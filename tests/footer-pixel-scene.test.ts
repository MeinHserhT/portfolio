import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CYCLIST_LOOP_SECONDS,
  DARK_FOOTER_PALETTE,
  FOOTER_IMAGE_HEIGHT,
  FOOTER_IMAGE_WIDTH,
  FOOTER_SCENE_ASSETS,
  LAMP_ANCHORS,
  LAMP_POOL_V,
  LIGHT_FOOTER_PALETTE,
  ROAD_PATH,
  STATIC_SCENE_TIME,
  WINDOW_ANCHORS,
  computeCyclistPose,
  computeFooterImagePlacement,
  computeLampHaloAttenuation,
  computeReadabilityScrimBands,
  ensureFooterSceneAssets,
  interpolateRoadPath,
  mapSceneUvToScreen,
  type FooterSceneMetrics,
  type RoadPath,
} from '../lib/footer-pixel-scene.ts';

const DESKTOP_METRICS: FooterSceneMetrics = {
  width: 1440,
  height: 520,
  contactBottom: 270,
  colophonTop: 430,
};

const MOBILE_METRICS: FooterSceneMetrics = {
  width: 390,
  height: 680,
  contactBottom: 450,
  colophonTop: 562,
};

test('computeFooterImagePlacement preserves aspect ratio and anchors street on desktop (1440x520)', () => {
  const placement = computeFooterImagePlacement(
    DESKTOP_METRICS,
    FOOTER_IMAGE_WIDTH,
    FOOTER_IMAGE_HEIGHT
  );

  const expectedAspect = FOOTER_IMAGE_WIDTH / FOOTER_IMAGE_HEIGHT;
  assert.ok(Math.abs(placement.drawW / placement.drawH - expectedAspect) < 1e-6);
  assert.equal(placement.drawW, DESKTOP_METRICS.width);
  assert.equal(placement.drawX, 0);
  assert.ok(placement.drawY <= 0, 'desktop wide crop should cover top edge');
  assert.ok(
    placement.drawY + placement.drawH >= DESKTOP_METRICS.height,
    'desktop wide crop should cover bottom edge'
  );

  const roadMid = interpolateRoadPath(0.5, ROAD_PATH);
  const roadScreen = mapSceneUvToScreen(roadMid.u, roadMid.v, placement);
  assert.ok(
    roadScreen.y >= DESKTOP_METRICS.contactBottom && roadScreen.y <= DESKTOP_METRICS.colophonTop,
    `expected desktop road y (${roadScreen.y}) inside [${DESKTOP_METRICS.contactBottom}, ${DESKTOP_METRICS.colophonTop}]`
  );
});

test('computeFooterImagePlacement zooms comfortably around street center on mobile (390x680)', () => {
  const placement = computeFooterImagePlacement(
    MOBILE_METRICS,
    FOOTER_IMAGE_WIDTH,
    FOOTER_IMAGE_HEIGHT
  );

  const expectedAspect = FOOTER_IMAGE_WIDTH / FOOTER_IMAGE_HEIGHT;
  assert.ok(Math.abs(placement.drawW / placement.drawH - expectedAspect) < 1e-6);
  assert.ok(placement.scale >= 1.0, `mobile scale (${placement.scale}) should avoid shrinking pixel art`);
  assert.ok(placement.drawW > MOBILE_METRICS.width);
  assert.ok(Math.abs(placement.drawX - (MOBILE_METRICS.width - placement.drawW) / 2) < 1e-6);
  assert.ok(
    placement.drawY < MOBILE_METRICS.contactBottom,
    'mobile image top should stay above contactBottom so no top seam enters the corridor'
  );

  const roadMid = interpolateRoadPath(0.5, ROAD_PATH);
  const roadScreen = mapSceneUvToScreen(roadMid.u, roadMid.v, placement);
  assert.ok(
    roadScreen.y >= MOBILE_METRICS.contactBottom && roadScreen.y <= MOBILE_METRICS.colophonTop,
    `expected mobile road y (${roadScreen.y}) inside [${MOBILE_METRICS.contactBottom}, ${MOBILE_METRICS.colophonTop}]`
  );
});

test('computeFooterImagePlacement handles degenerate metrics safely', () => {
  const placement = computeFooterImagePlacement(
    { width: 0, height: 0, contactBottom: 0, colophonTop: 0 },
    0,
    0
  );
  assert.equal(placement.drawW, 0);
  assert.equal(placement.drawH, 0);
  assert.equal(placement.scale, 0);
  assert.ok(Number.isFinite(placement.drawX) && Number.isFinite(placement.drawY));
});

test('mapSceneUvToScreen accurately maps LAMP_ANCHORS, WINDOW_ANCHORS, and ROAD_PATH across viewports', () => {
  assert.equal(LAMP_ANCHORS.length, 4, 'expected 4 measured streetlamp anchors');

  const desktopPlacement = computeFooterImagePlacement(
    DESKTOP_METRICS,
    FOOTER_IMAGE_WIDTH,
    FOOTER_IMAGE_HEIGHT
  );
  const mobilePlacement = computeFooterImagePlacement(
    MOBILE_METRICS,
    FOOTER_IMAGE_WIDTH,
    FOOTER_IMAGE_HEIGHT
  );

  let prevU = -1;
  for (const lamp of LAMP_ANCHORS) {
    assert.ok(lamp.u > prevU && lamp.u <= 1, `lamp.u should increase left-to-right: ${lamp.u}`);
    prevU = lamp.u;
    assert.ok(lamp.v >= 0 && lamp.v < LAMP_POOL_V, `lamp.v should sit above LAMP_POOL_V: ${lamp.v}`);
    assert.ok(lamp.radius > 0 && lamp.radius < 0.3, `lamp.radius invalid: ${lamp.radius}`);

    const desktopPt = mapSceneUvToScreen(lamp.u, lamp.v, desktopPlacement);
    const desktopPool = mapSceneUvToScreen(lamp.u, LAMP_POOL_V, desktopPlacement);
    assert.ok(desktopPt.x >= 0 && desktopPt.x <= DESKTOP_METRICS.width);
    assert.ok(desktopPool.y > desktopPt.y);

    const mobilePt = mapSceneUvToScreen(lamp.u, lamp.v, mobilePlacement);
    assert.ok(
      mobilePt.x >= mobilePlacement.drawX &&
        mobilePt.x <= mobilePlacement.drawX + mobilePlacement.drawW
    );
  }

  assert.ok(LAMP_POOL_V < ROAD_PATH.startV, 'sidewalk light pool should sit above road lane');

  for (const win of WINDOW_ANCHORS) {
    assert.ok(win.u >= 0 && win.u + win.w <= 1);
    assert.ok(win.v >= 0 && win.v + win.h <= 1);
    assert.ok(win.w > 0 && win.h > 0);
  }

  const startPt = mapSceneUvToScreen(ROAD_PATH.startU, ROAD_PATH.startV, desktopPlacement);
  const endPt = mapSceneUvToScreen(ROAD_PATH.endU, ROAD_PATH.endV, desktopPlacement);
  assert.ok(Math.abs(startPt.x - (desktopPlacement.drawX + ROAD_PATH.startU * desktopPlacement.drawW)) < 1e-6);
  assert.ok(Math.abs(endPt.y - (desktopPlacement.drawY + ROAD_PATH.endV * desktopPlacement.drawH)) < 1e-6);
});

test('cyclist interpolation along ROAD_PATH moves smoothly, loops cleanly, and frames static pose', () => {
  const p0 = interpolateRoadPath(0, ROAD_PATH);
  const pMid = interpolateRoadPath(0.5, ROAD_PATH);
  const p1 = interpolateRoadPath(1, ROAD_PATH);

  assert.deepEqual(p0, { u: ROAD_PATH.startU, v: ROAD_PATH.startV });
  assert.deepEqual(p1, { u: ROAD_PATH.endU, v: ROAD_PATH.endV });
  assert.ok(Math.abs(pMid.u - (ROAD_PATH.startU + ROAD_PATH.endU) * 0.5) < 1e-6);
  assert.ok(Math.abs(pMid.v - (ROAD_PATH.startV + ROAD_PATH.endV) * 0.5) < 1e-6);

  const desktopPlacement = computeFooterImagePlacement(
    DESKTOP_METRICS,
    FOOTER_IMAGE_WIDTH,
    FOOTER_IMAGE_HEIGHT
  );
  const mobilePlacement = computeFooterImagePlacement(
    MOBILE_METRICS,
    FOOTER_IMAGE_WIDTH,
    FOOTER_IMAGE_HEIGHT
  );

  // Seamless periodic wrap modulo CYCLIST_LOOP_SECONDS
  const poseA = computeCyclistPose(4.25, desktopPlacement, ROAD_PATH);
  const poseB = computeCyclistPose(4.25 + CYCLIST_LOOP_SECONDS, desktopPlacement, ROAD_PATH);
  assert.ok(Math.abs(poseA.x - poseB.x) < 1e-6);
  assert.ok(Math.abs(poseA.y - poseB.y) < 1e-6);

  // Monotonic progression within a single loop
  const earlier = computeCyclistPose(2, desktopPlacement, ROAD_PATH);
  const later = computeCyclistPose(14, desktopPlacement, ROAD_PATH);
  assert.ok(later.progress > earlier.progress);
  const expectedDir = ROAD_PATH.endU >= ROAD_PATH.startU ? 1 : -1;
  assert.equal(Math.sign(later.x - earlier.x), expectedDir);

  // Static frame keeps cyclist prominently inside both desktop and mobile viewports
  const staticDesktop = computeCyclistPose(STATIC_SCENE_TIME, desktopPlacement, ROAD_PATH);
  assert.ok(staticDesktop.x > 120 && staticDesktop.x < DESKTOP_METRICS.width - 120);
  assert.ok(
    staticDesktop.y >= DESKTOP_METRICS.contactBottom &&
      staticDesktop.y <= DESKTOP_METRICS.colophonTop
  );

  const staticMobile = computeCyclistPose(STATIC_SCENE_TIME, mobilePlacement, ROAD_PATH);
  assert.ok(staticMobile.x > 40 && staticMobile.x < MOBILE_METRICS.width - 40);
  assert.ok(
    staticMobile.y >= MOBILE_METRICS.contactBottom &&
      staticMobile.y <= MOBILE_METRICS.colophonTop
  );

  // Diagonal right-to-left isometric road path updates facing and slope accurately
  const diagonalPath: RoadPath = { startU: 1.0, startV: 0.76, endU: 0.0, endV: 0.88 };
  const diagPose = computeCyclistPose(STATIC_SCENE_TIME, desktopPlacement, diagonalPath);
  assert.equal(diagPose.facing, -1);
  assert.ok(diagPose.slope < 0, 'right-to-left downward path should produce negative dy/dx slope');
});

test('theme palettes, asset URLs, and SSR-safe asset loader remain consistent', () => {
  assert.equal(DARK_FOOTER_PALETTE.bg, '#0B0E11');
  assert.equal(LIGHT_FOOTER_PALETTE.bg, '#F7F8FA');
  assert.equal(FOOTER_SCENE_ASSETS.dark, '/assets/pixel-scenes/footer-street-dark.webp');
  assert.equal(FOOTER_SCENE_ASSETS.light, '/assets/pixel-scenes/footer-street-light.webp');

  const detach = ensureFooterSceneAssets(() => {});
  assert.equal(typeof detach, 'function');
  detach();
});

test('computeReadabilityScrimBands produces wide smooth feathers while preserving an open scenic corridor', () => {
  const desktopBands = computeReadabilityScrimBands(DESKTOP_METRICS);
  assert.ok(desktopBands.topFadeEnd - desktopBands.topFadeStart >= 56);
  assert.ok(desktopBands.colophonFadeEnd - desktopBands.colophonFadeStart >= 28);
  assert.ok(
    desktopBands.colophonFadeStart - desktopBands.topFadeEnd >= 60,
    'desktop corridor should leave a wide un-veiled band for sidewalk, crosswalk, and cyclist'
  );

  const mobileBands = computeReadabilityScrimBands(MOBILE_METRICS);
  assert.ok(mobileBands.topFadeEnd - mobileBands.topFadeStart >= 45);
  assert.ok(mobileBands.colophonFadeEnd - mobileBands.colophonFadeStart >= 28);
  assert.ok(
    mobileBands.colophonFadeStart - mobileBands.topFadeEnd >= 40,
    'mobile corridor should leave an open un-veiled band for sidewalk and cyclist'
  );
});

test('computeLampHaloAttenuation softens post-scrim glow behind contact text and keeps full strength in open corridor', () => {
  const behindLedger = computeLampHaloAttenuation(DESKTOP_METRICS.contactBottom - 40, DESKTOP_METRICS);
  assert.equal(behindLedger.allowPostScrimGlint, false);
  assert.ok(behindLedger.intensity > 0.15 && behindLedger.intensity <= 0.35);
  assert.ok(behindLedger.radiusScale < 0.85);

  const openCorridor = computeLampHaloAttenuation(MOBILE_METRICS.contactBottom + 24, MOBILE_METRICS);
  assert.equal(openCorridor.allowPostScrimGlint, true);
  assert.equal(openCorridor.intensity, 1);
  assert.equal(openCorridor.radiusScale, 1);
});
