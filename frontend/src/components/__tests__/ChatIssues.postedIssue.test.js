import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// 1.5.7 (first-visitor review, item 3): the issue posted to the chat showed
// its "Recommended Action" heading as a light grey box with dark text on the
// dark theme, and its time took the user bubble's white on a light card.
const css = fs.readFileSync(path.resolve(__dirname, '../ChatIssues.css'), 'utf8');
const rule = (selector) => {
  const at = css.indexOf(`${selector} {`);
  expect(at, selector).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf('}', at));
};

describe('the issue posted to the chat reads in both themes', () => {
  it('section headings use theme tokens, not fixed light colours', () => {
    expect(rule('.section-header')).toContain('background: var(--bg-sunken)');
    expect(rule('.section-header')).not.toMatch(/#f5f7fa|#e4e8eb|linear-gradient/);
    expect(rule('.section-header strong')).toContain('color: var(--text-primary)');
  });

  it('its time uses the muted text token, not the user bubble\'s white', () => {
    expect(rule('.message-bubble.issue-context .message-time')).toContain('color: var(--text-tertiary)');
  });
});
