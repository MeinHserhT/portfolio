import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HERO_CONTENT,
  FEATURED_PROJECTS,
  CAPABILITY_GROUPS,
  ARCHIVE_ITEMS,
  EXPERIENCE_ITEMS,
  EDUCATION_ITEM,
  CONTACT_DETAILS,
  PORTFOLIO_COPY,
  filterArchiveItems,
  collectAllVisibleStrings,
  auditCopyCompliance,
} from './portfolio-data.ts';

function collectStringsRecursive(value: unknown, path = 'root'): Array<{ path: string; text: string }> {
  if (typeof value === 'string') {
    return [{ path, text: value }];
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => collectStringsRecursive(entry, `${path}[${index}]`));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, entry]) =>
      collectStringsRecursive(entry, `${path}.${key}`)
    );
  }
  return [];
}

function assertObjectShapeParity(enValue: unknown, viValue: unknown, path = 'root'): void {
  assert.equal(typeof enValue, typeof viValue, `Type mismatch at ${path}`);

  if (typeof enValue === 'string' && typeof viValue === 'string') {
    assert.ok(enValue.trim().length > 0, `Empty EN string at ${path}`);
    assert.ok(viValue.trim().length > 0, `Empty VI string at ${path}`);
    return;
  }

  if (Array.isArray(enValue)) {
    assert.ok(Array.isArray(viValue), `Expected array in VI at ${path}`);
    assert.equal(enValue.length, viValue.length, `Array length mismatch at ${path}`);
    for (let i = 0; i < enValue.length; i += 1) {
      assertObjectShapeParity(enValue[i], viValue[i], `${path}[${i}]`);
    }
    return;
  }

  if (enValue && typeof enValue === 'object') {
    assert.ok(viValue && typeof viValue === 'object', `Expected object in VI at ${path}`);
    const enKeys = Object.keys(enValue).sort();
    const viKeys = Object.keys(viValue as Record<string, unknown>).sort();
    assert.deepEqual(enKeys, viKeys, `Key mismatch at ${path}`);
    for (const key of enKeys) {
      assertObjectShapeParity(
        (enValue as Record<string, unknown>)[key],
        (viValue as Record<string, unknown>)[key],
        `${path}.${key}`
      );
    }
  }
}

test('portfolio copy across EN and VI contains zero em/en dashes and zero banned AI buzzwords', () => {
  const allStrings = collectAllVisibleStrings();
  const audit = auditCopyCompliance(allStrings);

  assert.equal(audit.hasEmDash, false, `Found em dashes: ${audit.emDashMatches.join('; ')}`);
  assert.equal(
    audit.hasSpacedEnDash,
    false,
    `Found en dashes: ${audit.spacedEnDashMatches.join('; ')}`
  );
  assert.deepEqual(audit.buzzwordMatches, []);

  const recursiveStrings = collectStringsRecursive(PORTFOLIO_COPY, 'PORTFOLIO_COPY');
  for (const { path, text } of recursiveStrings) {
    assert.equal(text.includes('\u2014'), false, `Em dash found at ${path}: ${text}`);
    assert.equal(text.includes('\u2013'), false, `En dash found at ${path}: ${text}`);
    assert.equal(text.includes(' -- '), false, `Double hyphen dash found at ${path}: ${text}`);
  }
});

test('featured projects match exact 2-project specification, 2026 period, and URLs in EN and VI', () => {
  assert.equal(FEATURED_PROJECTS.length, 2);

  const [tabflow, xiangqi] = FEATURED_PROJECTS;
  assert.equal(tabflow.title, 'TabFlow (SaveTab)');
  assert.match(tabflow.period, /2026/);
  assert.equal(tabflow.liveUrl, 'https://savetab.vercel.app/');
  assert.equal(tabflow.repoUrl, 'https://github.com/MeinHserhT/savetab');
  assert.equal(tabflow.liveCta, 'Open TabFlow');
  assert.equal(tabflow.repoCta, 'View Source');
  assert.equal(tabflow.imagePath, '/assets/projects/tabflow.webp');

  assert.equal(xiangqi.title, 'Cờ Tướng - Xiangqi Master');
  assert.match(xiangqi.period, /2026/);
  assert.equal(xiangqi.liveUrl, 'https://cotuongonl.vercel.app/');
  assert.equal(xiangqi.liveCta, 'Play Xiangqi Master');
  assert.equal(xiangqi.imagePath, '/assets/projects/xiangqi.webp');

  for (const locale of ['en', 'vi'] as const) {
    const projects = PORTFOLIO_COPY[locale].projectsSection.items;
    assert.equal(projects.length, 2);
    for (const p of projects) {
      assert.match(p.period, /2026/, `${locale}:${p.id} period must reference 2026`);
    }
  }
});

test('archive filtering returns accurate subsets by engineering domain in both EN and VI', () => {
  for (const locale of ['en', 'vi'] as const) {
    const items = PORTFOLIO_COPY[locale].archiveSection.items;
    assert.equal(items.length, 4);
    for (const item of items) {
      assert.ok(
        item.highlights.length >= 2 && item.highlights.length <= 3,
        `${locale}:${item.id} should have 2 to 3 concise bullet points`
      );
    }
    assert.equal(filterArchiveItems(items, 'All').length, 4);
    assert.equal(filterArchiveItems(items, 'Automation & AI').length, 1);
    assert.equal(filterArchiveItems(items, 'Tracking & Web').length, 1);
    assert.equal(filterArchiveItems(items, 'Data & Cloud').length, 1);
    assert.equal(filterArchiveItems(items, 'Computer Vision & Web').length, 1);
    assert.equal(filterArchiveItems(items, 'Nonexistent Category').length, 0);
  }
});

test('experience, capabilities, education, and contact details are complete and exclude removed section 3 & 4 skills', () => {
  assert.equal(HERO_CONTENT.name, 'Vo Ngoc Minh');
  assert.equal(CAPABILITY_GROUPS.length, 3);
  assert.deepEqual(
    CAPABILITY_GROUPS.map((g) => g.id),
    ['web-development', 'technical-consulting', 'ai-workflow-automation']
  );
  for (const locale of ['en', 'vi'] as const) {
    const groups = PORTFOLIO_COPY[locale].capabilitiesSection.items;
    assert.equal(groups.length, 3);
    for (const group of groups) {
      assert.ok(group.skills.length <= 4, `${locale}:${group.id} skills should stay concise for single-row display`);
    }
  }
  assert.equal(EXPERIENCE_ITEMS.length, 3);
  assert.equal(EDUCATION_ITEM.institution, 'VNUHCM - University of Science');
  assert.equal(CONTACT_DETAILS.email, 'minhquynh0317@gmail.com');
  assert.equal(CONTACT_DETAILS.phoneHref, 'tel:+601111602448');
  assert.equal(CONTACT_DETAILS.linkedinUrl, 'https://linkedin.com/in/minh-vo-ngoc');
  assert.equal(CONTACT_DETAILS.githubUrl, 'https://github.com/MeinHserhT');

  const allText = collectAllVisibleStrings().join(' ');
  const removedSkills = [
    'Python',
    'SQL',
    'ETL Workflows',
    'BigQuery',
    'Data Lake Storage',
    'Azure Synapse Analytics',
    'Azure Data Factory',
    'PyTorch',
    'TensorFlow',
    'Jupyter Notebooks',
  ];
  for (const skill of removedSkills) {
    assert.equal(
      allText.includes(skill),
      false,
      `Expected removed skill "${skill}" not to appear in portfolio copy`
    );
  }
});

test('public copy never mentions internal hosts, tools, or IDs from work tooling', () => {
  const allText = collectAllVisibleStrings().join(' ').toLowerCase();
  const internalTerms = [
    'corp.google',
    'script.google.com',
    'vongoc',
    'casemon',
    'speakeasy',
    'gearloose',
    'toolytics',
    'qualdash',
    'q+',
  ];
  for (const term of internalTerms) {
    assert.equal(allText.includes(term), false, `Internal term "${term}" must not appear in public copy`);
  }
});

test('hero subheadline stays concise (<= 25 words) and CTAs stay specific in EN and VI', () => {
  const bannedCtas = ['get started', 'learn more', 'try now', 'explore', 'discover'];

  for (const locale of ['en', 'vi'] as const) {
    const content = PORTFOLIO_COPY[locale];
    const wordCount = content.hero.subheadline.trim().split(/\s+/).length;
    assert.ok(
      wordCount <= 25,
      `${locale} hero.subheadline has ${wordCount} words (max 25): "${content.hero.subheadline}"`
    );

    const ctas = [
      content.nav.emailCta,
      content.hero.primaryCta,
      content.hero.secondaryCta,
      content.contactSection.emailCta,
      ...content.projectsSection.items.flatMap((item) =>
        item.repoCta ? [item.liveCta, item.repoCta] : [item.liveCta]
      ),
    ];

    for (const cta of ctas) {
      const normalized = cta.trim().toLowerCase();
      for (const banned of bannedCtas) {
        assert.notEqual(normalized, banned, `Generic CTA "${cta}" is not allowed (${locale})`);
      }
    }
  }
});

test('EN and VI content maintain full structural parity, remove contact form copy, and define hero.xray labels', () => {
  assertObjectShapeParity(PORTFOLIO_COPY.en, PORTFOLIO_COPY.vi, 'PORTFOLIO_COPY');

  assert.equal(PORTFOLIO_COPY.en.nav.menuButtonLabel, 'Menu');
  assert.equal(PORTFOLIO_COPY.en.nav.closeButtonLabel, 'Close');
  assert.equal(PORTFOLIO_COPY.vi.nav.menuButtonLabel, 'Menu');
  assert.equal(PORTFOLIO_COPY.vi.nav.closeButtonLabel, 'Đóng');

  for (const locale of ['en', 'vi'] as const) {
    const content = PORTFOLIO_COPY[locale];
    assert.ok(content.nav.skipToContent.length > 0);
    assert.ok(content.archiveSection.emptyState.length > 0);
    assert.ok(content.archiveSection.resetFilterLabel.length > 0);

    assert.equal(
      'form' in content.contactSection,
      false,
      `${locale} contactSection must not contain form copy`
    );
    assert.equal(
      content.contactSection.description.toLowerCase().includes('form'),
      false,
      `${locale} contactSection.description must not mention a form`
    );
    assert.equal(
      content.contactSection.description.toLowerCase().includes('biểu mẫu'),
      false,
      `${locale} contactSection.description must not mention biểu mẫu`
    );
    assert.ok(content.contactSection.emailCta.length > 0);
    assert.ok(content.contactSection.labels.email.length > 0);

    assert.ok(content.hero.xray.switchLabel.length > 0);
    assert.ok(content.hero.xray.switchAriaLabel.length > 0);
    assert.ok(content.hero.xray.regionAriaLabel.length > 0);
    assert.ok(content.hero.xray.statusOn.length > 0);
    assert.ok(content.hero.xray.statusOff.length > 0);
    assert.ok(content.hero.xray.emptyPrompt.length > 0);
    assert.ok(content.hero.xray.nodeLabel.length > 0);
    assert.ok(content.hero.xray.sizeLabel.length > 0);
    assert.ok(content.hero.xray.eventLabel.length > 0);
    assert.ok(content.hero.xray.tokensLabel.length > 0);
    assert.ok(content.hero.xray.closeHint.length > 0);
    assert.deepEqual(Object.keys(content.hero.xray.targets).sort(), [
      'cta',
      'headline',
      'meta',
      'subheadline',
      'switch',
    ]);
  }

  assert.deepEqual(
    PORTFOLIO_COPY.en.projectsSection.items.map((item) => item.id),
    PORTFOLIO_COPY.vi.projectsSection.items.map((item) => item.id)
  );
  assert.deepEqual(
    PORTFOLIO_COPY.en.capabilitiesSection.items.map((item) => item.id),
    PORTFOLIO_COPY.vi.capabilitiesSection.items.map((item) => item.id)
  );
  assert.deepEqual(
    PORTFOLIO_COPY.en.archiveSection.items.map((item) => item.id),
    PORTFOLIO_COPY.vi.archiveSection.items.map((item) => item.id)
  );
  assert.deepEqual(
    PORTFOLIO_COPY.en.experienceSection.items.map((item) => item.id),
    PORTFOLIO_COPY.vi.experienceSection.items.map((item) => item.id)
  );
});

test('hero.xray copy complies with dash and buzzword rules and is collected by collectAllVisibleStrings', () => {
  const xrayStrings = [
    ...collectStringsRecursive(PORTFOLIO_COPY.en.hero.xray, 'en.hero.xray'),
    ...collectStringsRecursive(PORTFOLIO_COPY.vi.hero.xray, 'vi.hero.xray'),
  ].map((entry) => entry.text);

  const audit = auditCopyCompliance(xrayStrings);
  assert.equal(audit.hasEmDash, false, `Found em dashes in hero.xray: ${audit.emDashMatches.join('; ')}`);
  assert.equal(
    audit.hasSpacedEnDash,
    false,
    `Found en dashes in hero.xray: ${audit.spacedEnDashMatches.join('; ')}`
  );
  assert.deepEqual(audit.buzzwordMatches, []);

  const collected = new Set(collectAllVisibleStrings());
  for (const text of xrayStrings) {
    assert.equal(
      collected.has(text),
      true,
      `Expected hero.xray string "${text}" to be included in collectAllVisibleStrings()`
    );
  }
});
