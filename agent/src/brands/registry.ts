import { migros } from './migros.js';
import type { BrandConfig } from './types.js';

/** Add a new brand = add a config file + register it here. */
export const BRANDS: Record<string, BrandConfig> = {
  [migros.brandSlug]: migros,
};
