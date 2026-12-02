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

test('portfolio copy across EN and VI contains zero em dashes and zero banned AI buzzwords', () => {
  const allStrings = collectAllVisibleStrings();
  const audit = auditCopyCompliance(allStrings);

  assert.equal(audit.hasEmDash, false, `Found em dashes: ${audit.emDashMatches.join('; ')}`);
  assert.deepEqual(audit.buzzwordMatches, []);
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

  assert.equal(xiangqi.title, 'Cờ Tướng - Xiangqi Master');
  assert.match(xiangqi.period, /2026/);
  assert.equal(xiangqi.liveUrl, 'https://cotuongonl.vercel.app/');
  assert.equal(xiangqi.liveCta, 'Play Xiangqi Master');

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
