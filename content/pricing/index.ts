import training from './n-training';
import transfer from './transfer-math';
import { PricingContent } from './types';

const content: Record<string, PricingContent> = { 'n-training': training, 'transfer-math': transfer };

export function getPricingContent(slug: string): PricingContent | null {
  return Object.prototype.hasOwnProperty.call(content, slug) ? content[slug] : null;
}
