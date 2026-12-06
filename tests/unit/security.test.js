import { describe, expect, it } from 'vitest';
import { escapeHtml, parseBackup, safeUrl } from '../../src/core/security.js';

describe('security helpers', () => {
  it('escapes markup and quotes as text', () => {
    expect(escapeHtml(`<img src=x onerror="alert('x')">`)).toBe(
      '&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;',
    );
  });

  it('allows local, web, phone, and email links', () => {
    expect(safeUrl('./tasks')).toBe('./tasks');
    expect(safeUrl('https://example.org/path')).toBe('https://example.org/path');
    expect(safeUrl('tel:+15550100')).toBe('tel:+15550100');
    expect(safeUrl('mailto:hello@example.org')).toBe('mailto:hello@example.org');
  });

  it('rejects scriptable, data, and credential-bearing URLs', () => {
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(safeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(safeUrl('https://name:password@example.org')).toBeNull();
  });

  it('validates imported backup shape before it can be applied', () => {
    expect(parseBackup({ tasks: [], version: 2 }).tasks).toEqual([]);
    expect(() => parseBackup('{')).toThrow(/valid JSON/i);
    expect(() => parseBackup({ tasks: 'not a list' })).toThrow(/task list/i);
    expect(() => parseBackup({ tasks: [null] })).toThrow(/invalid/i);
  });
});
