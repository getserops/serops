import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key) => key }) }));
vi.mock('react-toastify', () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));
vi.mock('../AIBudgetCard', () => ({ default: () => null }));

vi.mock('../../../services/settings.service', () => ({
  default: {
    getAIProviders: vi.fn().mockResolvedValue([
      { id: 1, name: 'claude', display_name: 'Anthropic Claude', default_model: 'sonnet', is_active: true, requires_api_key: true },
      { id: 2, name: 'openai', display_name: 'OpenAI', default_model: 'gpt', is_active: true, requires_api_key: true },
      { id: 3, name: 'ollama', display_name: 'Ollama (Local)', default_model: 'qwen', is_active: true, requires_api_key: false },
      { id: 4, name: 'legacy', display_name: 'Legacy', default_model: 'old', is_active: false, requires_api_key: true },
    ]),
    getAISettings: vi.fn().mockResolvedValue({ default_provider: null, fallback_provider: null, use_custom_keys: false, monthly_budget_usd: null, budget_warn_pct: 80 }),
    // Only Claude has a key saved by this organisation.
    getAPIKeys: vi.fn().mockResolvedValue([{ provider_name: 'claude', masked_key: 'sk-…abcd', last_test_success: true }]),
    updateAISettings: vi.fn(),
  },
}));

import AISettings from '../AISettings';

// Track 1 (fresh install), finding 3: every provider showed "Active",
// including those with no key. "Active" now means set up by this
// organisation: a key, or the URL alone for a keyless provider.
describe('AI provider status', () => {
  it('is Active only once set up; Not set up otherwise; Inactive when not offered', async () => {
    render(<AISettings />);
    const row = async (name) => (await screen.findAllByText(name)).map((n) => n.closest('tr')).find(Boolean);
    expect((await row('Anthropic Claude')).textContent).toContain('common.active');
    for (const name of ['OpenAI', 'Ollama (Local)']) {
      const r = await row(name);
      expect(r.textContent).toContain('ai.notSetUp');
      expect(r.textContent).not.toContain('common.active');
    }
    expect((await row('Legacy')).textContent).toContain('common.inactive');
  });
});
