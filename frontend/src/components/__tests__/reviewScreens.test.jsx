import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTheme } from '@mui/material/styles';

import en from '../../locales/en.json';
import fr from '../../locales/fr.json';

// Review week, merged list (8 Dec 2026): S3, S4, S5, S6, S7, S10 and S14.

// t returns the key, with the count or the values it was given.
const t = (key, a, b) => {
  const o = (typeof a === 'object' ? a : b) || {};
  if (o.count != null) return `${key}:${o.count}`;
  if (o.n != null) return `${key}:${o.n}/${o.total}/${o.name}`;
  return key;
};
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t }) }));

vi.mock('../../context/ClusterContext', () => ({
  useCluster: () => ({ currentCluster: null, loading: false, filter: { environment: 'all' }, setField: vi.fn() }),
}));
vi.mock('../../hooks/useFilterUrlSync', () => ({ default: () => {} }));
vi.mock('../../hooks/useScrollCue', () => ({ default: () => {} }));
vi.mock('../CorrelationStrip', () => ({ default: () => null }));
vi.mock('../PostmortemModal', () => ({ default: () => null }));
vi.mock('../onboarding/hooks/useOnboardingStatus', () => ({
  useOnboardingStatus: () => ({
    status: { current_step: 'connect_observability', progress_percentage: 14, completed_steps: ['connect_ai_provider'], skipped_steps: [] },
    loading: false, error: null, refresh: vi.fn(), skipStep: vi.fn(), storeData: vi.fn(), dismiss: vi.fn(),
  }),
}));
vi.mock('../onboarding/steps/ObservabilityStep', () => ({ default: () => null }));
vi.mock('../../services/api-client', () => ({ default: { get: vi.fn(), post: vi.fn(), delete: vi.fn() } }));
vi.mock('../../services/project.service', () => ({ ProjectService: {} }));

import apiClient from '../../services/api-client';
import DataService, { diffRead } from '../../services/data.service';
import NotificationService from '../../services/notification.service';
import OnboardingTheme from '../onboarding/OnboardingTheme';
import OnboardingWizard from '../onboarding/OnboardingWizard';
import AIAnalysisFeed from '../AIAnalysisFeed';
import Data from '../Data';
import CodeChanges from '../CodeChanges';

const read = (file) => fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
const phone = (css, at = '@media (max-width: 767px)') => css.split(at).slice(1).join('\n');
const withQuery = (ui) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>
);

describe('S3: the Getting Started wizard in dark mode and on a phone', () => {
  afterEach(() => document.documentElement.removeAttribute('data-theme'));

  it('gives MUI the theme the app applied, and follows a change', async () => {
    const Mode = () => <span data-testid="mode">{useTheme().palette.mode}</span>;
    document.documentElement.setAttribute('data-theme', 'dark');
    render(<OnboardingTheme><Mode /></OnboardingTheme>);
    expect(screen.getByTestId('mode').textContent).toBe('dark');
    act(() => document.documentElement.setAttribute('data-theme', 'light'));
    await waitFor(() => expect(screen.getByTestId('mode').textContent).toBe('light'));
  });

  it('paints the panel with our tokens, not a fixed white', () => {
    const css = read('onboarding/OnboardingWizard.css');
    expect(css).toMatch(/\.onboarding-wizard\.MuiCard-root \{[^}]*background: var\(--bg-elevated\);[^}]*color: var\(--text-primary\);/);
    expect(css).not.toMatch(/#ffffff|#1e1e1e|prefers-color-scheme/i);
  });

  it('names the current step under the dots, the only label on a phone', () => {
    render(<MemoryRouter><OnboardingWizard /></MemoryRouter>);
    expect(document.querySelector('.onboarding-step-now').textContent).toBe('onboarding.stepOf:2/7/onboarding.steps.observability');
    const narrow = phone(read('onboarding/OnboardingWizard.css'), '@media (max-width: 600px)');
    expect(narrow).toMatch(/\.MuiStepLabel-labelContainer \{\s*display: none;/);
    expect(narrow).toMatch(/\.onboarding-step-now \{\s*display: block;/);
    expect(narrow).toContain('max-height: 75vh;');
    expect(en.onboarding.stepOf).toBe('Step {{n}} of {{total}}: {{name}}');
    expect(fr.onboarding.stepOf).toBe('Étape {{n}} sur {{total}} : {{name}}');
  });
});

describe('S4: the Overview counts the analyses the Analyses page lists', () => {
  const feed = { total_analyses: 12, feed: Array.from({ length: 5 }, (_, i) => ({ batch_id: `b${i}`, analyzed_at: '2026-11-26T03:00:00Z', summary: 's' })) };

  it('shows the list total when it has it: 14, not 12', () => {
    render(<MemoryRouter><AIAnalysisFeed data={feed} listTotal={14} /></MemoryRouter>);
    expect(screen.getByText(/dashboard\.totalAnalyses:14/)).toBeTruthy();
    expect(screen.getByRole('link', { name: /dashboard\.viewAllAnalyses:14/ }).getAttribute('href')).toBe('/dash/data');
  });

  it('keeps its own count when the list total is unavailable', () => {
    render(<MemoryRouter><AIAnalysisFeed data={feed} listTotal={undefined} /></MemoryRouter>);
    expect(screen.getByText(/dashboard\.totalAnalyses:12/)).toBeTruthy();
  });

  it('asks the Analyses page request for one row, with the same filters', async () => {
    apiClient.get.mockResolvedValueOnce({ data: { results: [{}], pagination: { total: 14 } } });
    expect(await DataService.getBatchTotal({ environment: 'production', cluster: 3 })).toBe(14);
    expect(apiClient.get).toHaveBeenLastCalledWith('/data/batches', { params: { limit: 1, offset: 0, environment: 'production', project: 'all', cluster: 3 } });
    apiClient.get.mockRejectedValueOnce(new Error('500'));
    await expect(DataService.getBatchTotal()).rejects.toThrow();
  });
});

describe('S5: unread counts the entries the list shows', () => {
  afterEach(() => vi.restoreAllMocks());

  it('two escalation levels of one issue are one unread entry', async () => {
    vi.spyOn(NotificationService, 'getAllNotifications').mockResolvedValue({ data: [
      { id: 4, subject: 'ESCALATION (Level 2): POD_CRASH in Shopfront', is_read: false, issue: 31, created_at: '2026-11-26T03:20:00Z' },
      { id: 3, subject: 'ESCALATION (Level 1): POD_CRASH in Shopfront', is_read: false, issue: 31, created_at: '2026-11-26T03:05:00Z' },
      { id: 2, subject: 'Digest: 7 issues resolved, 3 open', is_read: false, issue: null, created_at: '2026-11-26T02:00:00Z' },
    ] });
    const res = await NotificationService.getUnreadCount();
    expect(NotificationService.getAllNotifications).toHaveBeenCalledWith({ is_read: false });
    expect(res.data.unread_count).toBe(2);
  });
});

describe('S6: the empty Analyses page', () => {
  beforeEach(() => {
    vi.spyOn(DataService, 'getAvailableModels').mockResolvedValue([]);
    vi.spyOn(DataService, 'getBatches').mockResolvedValue({ results: [], count: 0, pagination: { total: 0, offset: 0, count: 0 } });
  });
  afterEach(() => vi.restoreAllMocks());

  it('no "Showing 1-0 of 0"; says how analyses come, with the sample', async () => {
    render(withQuery(<MemoryRouter initialEntries={['/dash/data']}><Data /></MemoryRouter>));
    await screen.findByText('data.noBatches');
    expect(document.querySelector('.pagination-footer')).toBeNull();
    expect(document.body.textContent).not.toContain('common.showing');
    expect(screen.getByText(/dashboard\.noAnalysisData/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'onboarding.viewSample' }).getAttribute('href')).toBe('/dash/data/details/sample');
  });

  it('the greyed "Analyze with AI" says why', async () => {
    render(withQuery(<MemoryRouter initialEntries={['/dash/data']}><Data /></MemoryRouter>));
    await screen.findByText('data.noBatches');
    const toggle = screen.getByRole('button', { name: /data\.analyzeWithAI/ });
    expect(toggle).toBeDisabled();
    expect(toggle.closest('.filter-dropdown').getAttribute('title')).toBe('data.analyzeNeedsSelection');
    expect(document.getElementById(toggle.getAttribute('aria-describedby')).textContent).toBe('data.analyzeNeedsSelection');
    expect(en.data.analyzeNeedsSelection).toBeTruthy();
    expect(fr.data.analyzeNeedsSelection).toBeTruthy();
  });
});

describe('S7: Code changes, sample and failure', () => {
  const page = (id) => render(
    <MemoryRouter initialEntries={[`/dash/code-changes/${id}`]}>
      <Routes><Route path="/dash/code-changes/:batchId" element={<CodeChanges />} /></Routes>
    </MemoryRouter>,
  );

  it('the sample incident shows its own commit, with no API call', async () => {
    apiClient.get.mockClear();
    page('sample');
    expect(await screen.findByText(/shrink redis pool/)).toBeTruthy();
    expect(screen.getByText('a3f1d8c0')).toBeTruthy();
    expect(apiClient.get).not.toHaveBeenCalled();
  });

  it('a failed request says so, not "no commits"', async () => {
    apiClient.get.mockRejectedValueOnce(Object.assign(new Error('404'), { response: { status: 404 } }));
    page('acme-1');
    expect(await screen.findByText('codeChanges.loadFailed')).toBeTruthy();
    expect(screen.queryByText('codeChanges.noCommitsRecorded')).toBeNull();
    expect(en.codeChanges.loadFailed).toBeTruthy();
    expect(fr.codeChanges.loadFailedHint).toBeTruthy();
  });

  it('an answer with no commit still says "no commits"', async () => {
    apiClient.get.mockResolvedValueOnce({ data: { data: { code_changes: [] } } });
    page('acme-2');
    expect(await screen.findByText('codeChanges.noCommitsRecorded')).toBeTruthy();
  });
});

describe('S10: a commit whose diff was not read', () => {
  const page = (id) => render(
    <MemoryRouter initialEntries={[`/dash/code-changes/${id}`]}>
      <Routes><Route path="/dash/code-changes/:batchId" element={<CodeChanges />} /></Routes>
    </MemoryRouter>,
  );
  const zero = { files: 0, additions: 0, deletions: 0 };
  const read = { sha: '11111111', message: 'feat: read', diff_fetched: true, stats: { files: 3, additions: 42, deletions: 8 }, files: [{ path: 'a.py' }] };
  const unread = { sha: '6e4e0512', message: 'release(payment): v0.10.8', diff_fetched: false, stats: zero, files: [] };

  it('takes the flag when the batch has it, otherwise no file and zero counts', () => {
    expect(diffRead({ diff_fetched: false, stats: { files: 2 } })).toBe(false);
    expect(diffRead({ diff_fetched: true, stats: zero, files: [] })).toBe(true);
    expect(diffRead({ stats: zero, files: [] })).toBe(false);
    expect(diffRead({})).toBe(false);
    expect(diffRead({ stats: { files: 1, additions: 0, deletions: 0 } })).toBe(true);
    expect(diffRead({ stats: zero, files: [{ path: 'x' }] })).toBe(true);
  });

  it('says "diff not read" for it, and the totals leave it out', async () => {
    apiClient.get.mockResolvedValueOnce({ data: { data: { code_changes: [read, unread] } } });
    page('acme-10');
    expect(await screen.findByText(/codeChanges\.diffNotRead$/)).toBeTruthy();
    const items = document.querySelectorAll('.cc-item');
    expect(items[1].querySelector('.cc-stats').textContent.trim()).toBe('codeChanges.diffNotRead');
    expect(items[1].textContent).not.toMatch(/\+0|−0/);
    expect(items[0].querySelector('.cc-stats').textContent).toMatch(/3 codeChanges\.files\+42−8/);
    expect(screen.getByText('codeChanges.diffNotReadNote:1')).toBeTruthy();
    expect([...document.querySelectorAll('.cc-number-value')].map((e) => e.textContent)).toEqual(['2', '3', '+42', '−8']);
  });

  it('a batch from before the flag, no diff read at all: dashes, not zeros', async () => {
    const { diff_fetched: _a, ...old1 } = unread;
    apiClient.get.mockResolvedValueOnce({ data: { data: { code_changes: [old1, { ...old1, sha: 'ac01a635' }] } } });
    page('acme-11');
    expect(await screen.findByText('codeChanges.diffNotReadNote:2')).toBeTruthy();
    expect(screen.getAllByText(/codeChanges\.diffNotRead$/)).toHaveLength(2);
    expect([...document.querySelectorAll('.cc-number-value')].map((e) => e.textContent)).toEqual(['2', '—', '—', '—']);
    for (const s of document.querySelectorAll('.cc-stats')) expect(s.textContent.trim()).toBe('codeChanges.diffNotRead');
  });

  it('has its strings in English and French', () => {
    for (const l of [en, fr]) {
      expect(l.codeChanges.diffNotRead).toBeTruthy();
      expect(l.codeChanges.diffNotReadNote_one).toContain('{{count}}');
      expect(l.codeChanges.diffNotReadNote_other).toContain('{{count}}');
    }
  });
});

describe('S14: text cut at phone width', () => {
  it('a stacked-table label breaks between words only', () => {
    const label = phone(read('../styles/primitives.css')).match(/\.table-stack td::before \{[^}]*\}/)[0];
    expect(label).toContain('overflow-wrap: normal;');
    expect(label).toContain('min-width: min-content;');
  });
});
