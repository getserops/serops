import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import en from '../../locales/en.json';
import fr from '../../locales/fr.json';

const translate = (key, opts = {}) => {
  const text = key.split('.').reduce((o, k) => o?.[k], en);
  if (typeof text !== 'string') return typeof opts === 'string' ? opts : (opts.defaultValue ?? key);
  return text.replace(/\{\{(\w+)\}\}/g, (_, name) => opts[name] ?? '');
};
const i18n = vi.hoisted(() => ({ t: null }));
i18n.t = translate;
vi.mock('react-i18next', () => ({ useTranslation: () => i18n }));
vi.mock('react-toastify', () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() } }));
vi.mock('../../services/observability.service', () => ({ default: { create: vi.fn(), update: vi.fn(), delete: vi.fn(), healthCheck: vi.fn() } }));
vi.mock('../../services/cluster.service', () => ({ default: { list: vi.fn().mockResolvedValue([]) } }));
vi.mock('../../utils/permissions', () => ({ usePermissions: () => () => true }));

import { LogProviderPanel } from '../settings/ObservabilitySettings';

// Track 1 (fresh install), finding 2: the empty Log Providers tab said
// "Using system default until you add one." A fresh install has no
// default log store and the backend reads none from the environment.
describe('Log Providers, empty', () => {
  it('says there is no default and what adding one does', async () => {
    render(<LogProviderPanel integrations={[]} onRefresh={() => {}} />);
    expect(await screen.findByText('There is no default log store: add one so analyses can read your logs.')).toBeInTheDocument();
    expect(screen.queryByText(/system default/i)).toBeNull();
  });

  it('has the sentence for logs and metrics, in English and French, and no "system default" left', () => {
    for (const d of [en, fr]) {
      expect(Object.keys(d.observabilitySettings.emptyNoDefault).sort()).toEqual(['logs', 'metrics']);
      expect(d.observabilitySettings.emptyDefaultNote).toBeUndefined();
    }
  });
});
