"""Shorter analysis text (1.5.6): a stored long answer (the old prompt) and a
short one (the new prompt, numbered action on separate lines) both pass
through parsing, storage, the notification payload and every sender."""
from __future__ import annotations

import json
import uuid

from django.test import TestCase
from django.utils import timezone

from Data.models import AIAnalyzedBatch, Issue
from Organisations.models import Organisations
from Projects.models import Project
from ai_model.response_repair import repair_json
from ai_model.tasks import _apply_primary_analysis_to_batch
from notifications import incident_dispatcher
from notifications.senders import email, opsgenie, pagerduty, slack, teams

LONG_ROOT = ' '.join(
    ['The pricing service began returning HTTP 500 at 09:14 after commit a1b2c3d4 '
     'changed the discount rounding in pricing/rules.py, which divides by a tier '
     'count that is zero for new customers, as the traceback shows.'] * 5)
LONG = {
    'description': 'Checkout fails for new customers. ' * 6,
    'root_cause': LONG_ROOT,
    'recommended_action': ('Roll back commit a1b2c3d4 on the pricing service, then add a guard '
                           'for a zero tier count and a test for new customers, and watch the '
                           'error rate for thirty minutes after the deploy. ') * 2,
    'reasoning': ['I saw ZeroDivisionError in pricing logs from 09:14 onwards on every pod, '
                  'with the same traceback in rules.py. ' * 2] * 5,
}
SHORT = {
    'description': 'Checkout returns HTTP 500 for new customers since 09:14; existing customers are not affected.',
    'root_cause': ('Commit a1b2c3d4, deployed at 09:12, divides by the tier count in pricing/rules.py, '
                   'which is zero for new customers. The ZeroDivisionError traceback points at that line.'),
    'recommended_action': ('1. Roll back the pricing service to the version before a1b2c3d4.\n'
                           '2. Guard the division against a zero tier count.\n'
                           '3. Add a test for a customer with no tier.'),
    'reasoning': ['I saw ZeroDivisionError in the pricing logs from 09:14 on every pod.',
                  'I found commit a1b2c3d4 deployed two minutes earlier, touching rules.py.',
                  'I ruled out the database: its latency and error rate stayed flat.'],
}


def _strings(value) -> list:
    """Every string inside a sender's JSON body."""
    if isinstance(value, str):
        return [value]
    if isinstance(value, dict):
        value = list(value.values())
    if isinstance(value, (list, tuple)):
        return [s for v in value for s in _strings(v)]
    return []


def _response(fields: dict) -> str:
    """The raw text a model returns."""
    return json.dumps({'summary': {'total_entries': 3}, 'correlated_issues': [{
        'issue_type': 'POTENTIAL_BUG', 'scope': 'SERVICE', 'component': 'pricing',
        'severity': 'CRITICAL', 'error_class': 'UNHANDLED_EXCEPTION',
        'error_target': 'pricing/rules.py', 'confidence': 'HIGH',
        'caused_by_commits': ['a1b2c3d4'], **fields,
    }]})


class LongAndShortTextTest(TestCase):

    def setUp(self):
        self.org = Organisations.objects.create(name=f'txt-{uuid.uuid4().hex[:6]}')
        self.project = Project.objects.create(name='shop', organisation=self.org)

    def _store(self, fields):
        batch = AIAnalyzedBatch.objects.create(
            batch_id=f'b-{uuid.uuid4().hex[:8]}', project=self.project, organisation=self.org,
            timestamp=timezone.now(), environment='prod', data={'logs': []},
        )
        raw = _response(fields)
        parsed = json.loads(raw)
        # A body cut short goes through the repair; it must keep the text too.
        self.assertEqual(repair_json(raw)['correlated_issues'][0]['recommended_action'],
                         fields['recommended_action'])
        _apply_primary_analysis_to_batch(batch, parsed, model_name='m')
        return batch, Issue.objects.get(batch=batch)

    def _check(self, fields):
        batch, issue = self._store(fields)
        self.assertEqual(issue.description, fields['description'])
        self.assertEqual(issue.root_cause, fields['root_cause'])
        self.assertEqual(issue.recommendation, fields['recommended_action'])
        self.assertEqual(issue.reasoning.count('\n') + 1, len(fields['reasoning']))
        self.assertTrue(issue.reasoning.startswith('1. I saw'))

        payload = incident_dispatcher._build_payload(batch, alert_event=None)
        self.assertEqual(payload['root_cause'], fields['root_cause'])
        self.assertEqual(payload['recommendation'], fields['recommended_action'])
        self.assertEqual(payload['issues'][0]['description'], fields['description'])

        rec = fields['recommended_action']
        self.assertTrue(any(rec[:400] in t for t in _strings(slack._build_blocks(payload))))
        self.assertIn(rec[:400], _strings(teams._build_message_card(payload)))
        body = email._format_body(payload)
        self.assertIn(rec.split('\n')[0], body)
        self.assertIn(fields['root_cause'], body)

        class Channel:
            def get_api_key(self):
                return 'rk'
        event = pagerduty._build_change_event(Channel(), payload)
        self.assertEqual(event['payload']['custom_details']['recommendation'], rec[:1000])
        og = opsgenie._build_body(payload)
        self.assertIn(rec, og['description'])
        return payload

    def test_long_answer(self):
        self._check(LONG)

    def test_short_answer_keeps_numbered_lines(self):
        payload = self._check(SHORT)
        self.assertEqual(payload['recommendation'].split('\n')[1],
                         '2. Guard the division against a zero tier count.')
        body = email._format_body(payload)
        self.assertIn('2. Guard the division against a zero tier count.', body)
