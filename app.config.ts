import type { ExpoConfig } from 'expo/config';

import brand from './src/config/brand.json';

// The brand name lives in src/config/brand.json, so renaming the site is a one-file change.
const config: ExpoConfig = {
  name: brand.name,
  slug: brand.slug,
  version: '1.0.0',
  platforms: ['web'],
  web: { bundler: 'metro', output: 'single', name: brand.name, description: brand.description },
  plugins: ['expo-router', 'expo-font'],
};

export default config;
