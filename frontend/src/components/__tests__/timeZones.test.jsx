import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react';

vi.mock('react-router-dom', async (orig) => ({ ...(await orig()), useNavigate: () => vi.fn() }));

import { formatTick } from '../BatchTimelineChart';
import { LineTime } from '../Detail';

// 1.5.7 (first-visitor review, item 1): every time on screen shows its zone.
// The owner, in Paris, read raw log lines in UTC beside a column in CET,
// and the correlated timeline and Metrics charts with no zone at all.
const paris = () => window.localStorage.getItem.mockImplementation((k) => (k === 'seropsSettings' ? JSON.stringify({ timezone: 'Europe/Paris' }) : null));
const t = (key, vars) => (vars ? `${key} ${JSON.stringify(vars)}` : key);

describe('the correlated timeline axis', () => {
  beforeEach(paris);

  it('prints its clock in the user\'s zone and names the zone on its last label', () => {
    const at = Date.parse('2026-11-26T03:17:30Z');
    expect(formatTick(at, 10 * 60 * 1000)).toBe('04:17:30');
    expect(formatTick(at, 10 * 60 * 1000, true)).toBe('04:17:30 CET');
    expect(formatTick(at, 2 * 3600 * 1000)).toBe('04:17');
    expect(formatTick(at, 3 * 86400 * 1000, true)).toBe('26 Nov 04:17 CET');
  });

  it('places a metric point written without a zone at its UTC moment', async () => {
    const { asServerUtc } = await import('../../utils/dates');
    expect(formatTick(Date.parse(asServerUtc('2026-11-26T03:17:30')), 600000)).toBe('04:17:30');
  });
});

describe('a raw log line that writes its own time', () => {
  beforeEach(paris);

  it('names that time with its zone and the same moment in the user\'s zone', () => {
    const { container } = render(<LineTime t={t} recordTime="2026-11-26T03:22:08+00:00"
      message={'{"message":"[GetQuote] completed request","timestamp":"2026-11-26T03:23:00.340Z"}'} />);
    const el = container.querySelector('.detail-log-linetime');
    expect(el.textContent).toBe('detail.lineTime {"written":"03:23:00 UTC","here":"04:23:00 CET"}');
    expect(el.getAttribute('title')).toBe('detail.lineTimeTitle');
  });

  it('says nothing when the line has no time, or its zone is the user\'s', () => {
    expect(render(<LineTime t={t} recordTime={null} message="pool exhausted" />).container.innerHTML).toBe('');
    window.localStorage.getItem.mockImplementation((k) => (k === 'seropsSettings' ? JSON.stringify({ timezone: 'UTC' }) : null));
    expect(render(<LineTime t={t} recordTime={null} message="at 2026-11-26T03:23:00Z" />).container.innerHTML).toBe('');
  });
});
