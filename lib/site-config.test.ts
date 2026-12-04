import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSiteUrl } from './site-config.ts';

test('resolveSiteUrl prefers valid env URLs and safely ignores placeholders', () => {
  assert.equal(
    resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: 'https://vongocminh.dev/portfolio' }),
    'https://vongocminh.dev'
  );
  assert.equal(
    resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'vongocminh.vercel.app' }),
    'https://vongocminh.vercel.app'
  );
  assert.equal(
    resolveSiteUrl({ APP_URL: 'MY_APP_URL' }),
    'https://portfolio-meinhserhts-projects.vercel.app'
  );
  assert.equal(
    resolveSiteUrl({}),
    'https://portfolio-meinhserhts-projects.vercel.app'
  );
});
