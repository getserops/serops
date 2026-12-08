import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { toast } from 'react-toastify';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key) => key }),
}));
vi.mock('react-toastify', () => ({ toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() } }));
vi.mock('../AIBudgetCard', () => ({ default: () => null }));

const saveAPIKey = vi.fn();
vi.mock('../../../services/settings.service', () => ({
  default: {
    getAIProviders: vi.fn().mockResolvedValue([
      { id: 1, name: 'gemini', display_name: 'Google Gemini', default_model: 'flash', is_active: true, requires_api_key: true },
      { id: 2, name: 'ollama', display_name: 'Ollama (Local)', default_model: 'qwen', is_active: true, requires_api_key: false },
    ]),
    getAISettings: vi.fn().mockResolvedValue({ default_provider: 2, fallback_provider: null, use_custom_keys: false, monthly_budget_usd: null, budget_warn_pct: 80 }),
    getAPIKeys: vi.fn().mockResolvedValue([]),
    saveAPIKey: (...args) => saveAPIKey(...args),
  },
}));

import AISettings from '../AISettings';

// Review week 27 Nov, track 1, finding 1: the server's reason for refusing a
// Base URL ({"base_url": ["..."]}) was replaced by a generic "save failed".
describe('AISettings Base URL', () => {
  beforeEach(() => { saveAPIKey.mockReset(); toast.error.mockReset(); });

  it('shows the server reason when a Base URL is refused', async () => {
    saveAPIKey.mockRejectedValue({
      response: { status: 400, data: { base_url: ['URL must start with http:// or https://'] } },
    });
    render(<AISettings />);
    const url = (await screen.findAllByLabelText('ai.baseUrlAria'))[1];
    await userEvent.type(url, 'ollama:11434/v1');
    await userEvent.click(screen.getAllByRole('button', { name: 'ai.saveKey' })[1]);
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('URL must start with http:// or https://'));
    expect(saveAPIKey).toHaveBeenCalledWith(2, '', 'ollama:11434/v1');
  });

  it('sends a Compose service name as typed', async () => {
    saveAPIKey.mockResolvedValue({});
    render(<AISettings />);
    const url = (await screen.findAllByLabelText('ai.baseUrlAria'))[1];
    await userEvent.type(url, 'http://ollama:11434/v1');
    await userEvent.click(screen.getAllByRole('button', { name: 'ai.saveKey' })[1]);
    await waitFor(() => expect(saveAPIKey).toHaveBeenCalledWith(2, '', 'http://ollama:11434/v1'));
    expect(toast.error).not.toHaveBeenCalled();
  });
});
