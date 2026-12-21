import { describe, expect, it } from 'vitest';
import pkg from '../../../package.json';
import { APP_RELEASES, APP_VERSION } from '../releases';

describe('App Version & In-App Changelog Guard', () => {
  it('keeps package.json version, APP_VERSION, and latest changelog entry strictly aligned (>= 1.0.0)', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    const major = Number(APP_VERSION.split('.')[0]);
    expect(major).toBeGreaterThanOrEqual(1);

    expect(pkg.version).toBe(APP_VERSION);
    expect(APP_RELEASES.length).toBeGreaterThanOrEqual(1);
    expect(APP_RELEASES[0]?.version).toBe(APP_VERSION);
  });

  it('ensures every release has unique version numbers and non-empty highlights', () => {
    const seen = new Set<string>();
    for (const rel of APP_RELEASES) {
      expect(seen.has(rel.version)).toBe(false);
      seen.add(rel.version);
      expect(rel.title.trim().length).toBeGreaterThan(0);
      expect(rel.highlights.length).toBeGreaterThan(0);
    }
  });
});
