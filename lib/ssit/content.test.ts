import { describe, expect, it } from 'vitest';
import { facts, sources } from '@/content/ssit/facts';
import { hub, pages } from '@/content/ssit/pages';
import { validateContent } from './content';

describe('SSIT content', () => {
  it('resolves unique references, checks pending values and official evidence', () => {
    expect(facts).toHaveLength(33);
    expect(sources).toHaveLength(11);
    expect(validateContent).not.toThrow();
  });

  it('requires the hub before publishing any child', () => {
    if (hub.status === 'draft') expect(pages.every(page => page.status === 'draft')).toBe(true);
  });
});
