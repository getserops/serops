import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

// Review item 4: dates are formatted in utils/dates.js only, so they follow
// the user's time zone and language. A direct toLocale*String call on a date
// ignores both.
const SRC = resolve(__dirname, '../..');
const files = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) return name === '__tests__' || name === 'test' ? [] : files(path);
  return /\.(jsx?|tsx?)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
});
// Numbers may still use toLocaleString(): these are the lines that do.
const NUMBERS = /(token_count|tokensTotal|logs_analyzed|total_records|\.kept|\.total)\??\.toLocaleString\(\)/g;

describe('dates go through utils/dates.js', () => {
  it('no file formats a date with toLocaleString, toLocaleDateString or toLocaleTimeString', () => {
    const found = [];
    for (const file of files(SRC)) {
      const name = relative(SRC, file);
      if (name === join('utils', 'dates.js')) continue;
      readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
        const rest = line.replace(NUMBERS, '');
        if (/\.toLocale(Date|Time)?String\(/.test(rest)) found.push(`${name}:${index + 1}`);
      });
    }
    expect(found).toEqual([]);
  });

  // 1.5.7 (first-visitor review, item 1): the Metrics charts (date-fns) and
  // the correlated timeline (getHours) printed clocks in the browser's zone
  // with no zone shown, an hour away from every other screen. The
  // Investigate window builds a datetime-local input value, which is local
  // time by definition: the one exception.
  it('no file prints a clock with getHours/getMinutes or date-fns', () => {
    const found = [];
    for (const file of files(SRC)) {
      const name = relative(SRC, file);
      if (name === join('utils', 'dates.js') || name === join('components', 'investigate', 'window.js')) continue;
      readFileSync(file, 'utf8').split('\n').forEach((line, index) => {
        if (/\.get(Hours|Minutes|Seconds)\(\)|from ['"]date-fns['"]/.test(line)) found.push(`${name}:${index + 1}`);
      });
    }
    expect(found).toEqual([]);
  });
});
