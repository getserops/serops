"""Shorter analysis text (1.5.6): one job and a length for each issue field.

Before, the output template asked for a "detailed technical explanation" in
root_cause while rule 10 asked for a concise one, and nothing limited
description, recommended_action or the reasoning steps. An issue on the demo
told the same story three times (about 450 words).
"""
from django.test import SimpleTestCase

from ai_model.prompts import _BATCH_ANALYSIS_SYSTEM, _JSON_TEMPLATE

P = _BATCH_ANALYSIS_SYSTEM


class FieldLimitsInPromptTest(SimpleTestCase):

    def test_template_no_longer_asks_for_detail(self):
        self.assertNotIn('detailed technical explanation', P)
        self.assertNotIn('"recommended_action": "<action>"', _JSON_TEMPLATE)
        self.assertNotIn('"<description>"', _JSON_TEMPLATE)

    def test_template_gives_each_limit(self):
        self.assertIn('1 or 2 sentences, about 40 words', _JSON_TEMPLATE)
        self.assertIn('at most 3 sentences, about 60 words', _JSON_TEMPLATE)
        self.assertIn('2 to 4 numbered steps', _JSON_TEMPLATE)
        self.assertIn('one sentence of at most 25 words', _JSON_TEMPLATE)
        self.assertIn('at most one prevention step, last', _JSON_TEMPLATE)

    def test_rules_give_one_job_per_field(self):
        self.assertIn('no fact is told in two fields', P)
        self.assertIn('`description`: what is failing and what the user sees, not the cause. '
                      '1 or 2 sentences, about 40 words.', P)
        self.assertIn('At most 3 sentences, about 60 words.', P)
        self.assertIn('When confidence is not HIGH, add one short sentence saying what could '
                      'not be confirmed.', P)
        self.assertIn('2 to 4 numbered steps, each on its own line', P)
        self.assertIn('The first step restores service.', P)
        self.assertIn('Each step is one sentence of at most 25 words', P)
        self.assertIn('a step does not repeat the commit or a time already given in root_cause', P)
        self.assertIn('At most one step is about preventing a recurrence, and it comes last.', P)
        self.assertIn('not a retelling of the root cause', P)

    def test_facts_other_rules_require_stay_in_root_cause(self):
        for kept in ('the commit SHA (rule 14)', 'the host when the failure is confined to one (rule 8)',
                     'the metric values (rule 18)', 'the span and its duration (rule 19)'):
            self.assertIn(kept, P)
        self.assertIn('Ruled-out alternatives go to reasoning', P)
        # symptoms of other services: description only (rule 9)
        self.assertIn('Describe the symptoms of the affected services in the description, and', P)
        self.assertNotIn('in the description and root_cause', P)

    def test_action_is_one_string_not_a_list(self):
        # Storage keeps recommended_action as text; a JSON array would be
        # stored as its Python repr.
        self.assertIn('"recommended_action": "<one string of', _JSON_TEMPLATE)
        self.assertIn('**recommended_action**: one string of', P)

    def test_every_time_carries_its_zone(self):
        # First-visitor review, 27 Nov: the AI text gave log times (UTC) with no
        # zone while the screens show the browser's zone, so the two read an
        # hour apart. Rule 10a: the zone the data gives, never a conversion.
        self.assertIn('10a. **Every time carries its zone, as the data gives it.**', P)
        self.assertIn('never a bare "00:24:45"', P)
        self.assertIn('no zone (metric points) is UTC', P)
        self.assertIn('Never convert a time to another zone', P)

    def test_still_no_interpolation_in_the_cached_prefix(self):
        self.assertNotIn('{batch', P)
        self.assertNotIn('{environment', P)
