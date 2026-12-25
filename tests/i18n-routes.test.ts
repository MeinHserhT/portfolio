import assert from 'node:assert/strict';
import test from 'node:test';
import { CASE_STUDIES, getNextCaseStudy } from '../lib/case-studies.ts';
import {
  PROJECT_SLUGS,
  getAlternatePaths,
  getHomePath,
  getLocaleFromPathname,
  getProjectPath,
  isProjectSlug,
  switchLocalePath,
} from '../lib/i18n-routes.ts';
import { PORTFOLIO_COPY } from '../lib/portfolio-data.ts';

test('switchLocalePath maps home and project routes cleanly between EN and VI', () => {
  assert.equal(switchLocalePath('/', 'vi'), '/vi');
  assert.equal(switchLocalePath('/vi', 'en'), '/');
  assert.equal(switchLocalePath('/vi/', 'en'), '/');
  assert.equal(switchLocalePath('/', 'en'), '/');
  assert.equal(switchLocalePath('/vi', 'vi'), '/vi');

  assert.equal(switchLocalePath('/projects/tabflow', 'vi'), '/vi/projects/tabflow');
  assert.equal(switchLocalePath('/vi/projects/tabflow', 'en'), '/projects/tabflow');
  assert.equal(switchLocalePath('/projects/omnitool/', 'vi'), '/vi/projects/omnitool');
  assert.equal(switchLocalePath('/vi/projects/xiangqi/', 'en'), '/projects/xiangqi');
});

test('getLocaleFromPathname, getHomePath, getProjectPath, and getAlternatePaths stay consistent', () => {
  assert.equal(getLocaleFromPathname('/'), 'en');
  assert.equal(getLocaleFromPathname('/projects/tabflow'), 'en');
  assert.equal(getLocaleFromPathname('/vi'), 'vi');
  assert.equal(getLocaleFromPathname('/vi/projects/omnitool'), 'vi');

  assert.equal(getHomePath('en'), '/');
  assert.equal(getHomePath('vi'), '/vi');
  assert.equal(getProjectPath('xiangqi', 'en'), '/projects/xiangqi');
  assert.equal(getProjectPath('xiangqi', 'vi'), '/vi/projects/xiangqi');

  assert.deepEqual(getAlternatePaths('/projects/tabflow'), {
    en: '/projects/tabflow',
    vi: '/vi/projects/tabflow',
    xDefault: '/projects/tabflow',
  });
});

test('every PROJECT_SLUGS entry has complete EN and VI case studies and cycles cleanly', () => {
  assert.equal(isProjectSlug('tabflow'), true);
  assert.equal(isProjectSlug('xiangqi'), true);
  assert.equal(isProjectSlug('omnitool'), true);
  assert.equal(isProjectSlug('room-exe'), false);
  assert.equal(isProjectSlug('fridgekeeper'), false);

  for (const slug of PROJECT_SLUGS) {
    for (const locale of ['en', 'vi'] as const) {
      const study = CASE_STUDIES[locale][slug];
      assert.ok(study, `Missing ${locale} case study for ${slug}`);
      assert.ok(study.title.length > 0);
      assert.ok(study.problem.length >= 2);
      assert.ok(study.architecture.length >= 3);
      assert.ok(study.decisions.length >= 3);
      assert.ok(study.highlights.length >= 3);

      const next = getNextCaseStudy(slug, locale);
      assert.notEqual(next.slug, slug);
    }
  }
});

test('bilingual portfolio data stays aligned across featured projects and tooling items', () => {
  assert.equal(
    PORTFOLIO_COPY.en.projectsSection.items.length,
    PORTFOLIO_COPY.vi.projectsSection.items.length
  );
  assert.equal(
    PORTFOLIO_COPY.en.toolingSection.items.length,
    PORTFOLIO_COPY.vi.toolingSection.items.length
  );
  for (const item of PORTFOLIO_COPY.en.projectsSection.items) {
    assert.ok(item.stack.includes('TypeScript'), `${item.title} should list TypeScript`);
  }
});
