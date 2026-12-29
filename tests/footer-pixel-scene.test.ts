import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CLOUD_PARALLAX_FACTOR,
  CURB_V,
  DARK_FOOTER_PALETTE,
  FOOTER_SCENE_ASSETS,
  FOOTER_TILE_HEIGHT,
  FOOTER_TILE_WIDTH,
  LAMP_ANCHORS,
  LAMP_POOL_V,
  LANE_CHANGE_DURATION_SEC,
  LANE_CHANGE_PRE_SIGNAL_SEC,
  LIGHT_FOOTER_PALETTE,
  MIDSTREET_PARALLAX_FACTOR,
  MOBILE_ROAD_SPEED_SCALE,
  REDUCED_MOTION_TIME_SCALE,
  ROAD_PARALLAX_FACTOR,
  ROAD_SPEED_CSS_PX_PER_SEC,
  SKYLINE_PARALLAX_FACTOR,
  STATIC_SCENE_TIME,
  URGENT_LANE_CHANGE_DURATION_SEC,
  VEHICLE_SPECS,
  WHEEL_SPIN_PHASE_PER_PX,
  WINDOW_ANCHORS,
  chooseHeroTargetLane,
  computeFooterParallaxLayout,
  computeLampHaloAttenuation,
  computeLongitudinalGap,
  computeParallaxOffset,
  computeReadabilityScrimBands,
  createTrafficSimulation,
  ensureFooterSceneAssets,
  getMinOppositeLaneStaggerPx,
  getRoadSpeedPxPerSec,
  hasHeroCollision,
  hasSideBySideBlockade,
  sampleTopScrimAlpha,
  sortVehiclesByDepth,
  stepTrafficSimulation,
  syncTrafficSimulationViewport,
  type FooterSceneMetrics,
  type TrafficVehicle,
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

test('seamless parallax wrap offsets maintain 0.075x skyline vs 1.0x street/road ratio and wrap cleanly', () => {
  const tileW = 800;
  const scrollA = 420;

  const skyA = computeParallaxOffset(scrollA, SKYLINE_PARALLAX_FACTOR, tileW);
  const streetA = computeParallaxOffset(scrollA, MIDSTREET_PARALLAX_FACTOR, tileW);
  const roadA = computeParallaxOffset(scrollA, ROAD_PARALLAX_FACTOR, tileW);

  assert.equal(ROAD_SPEED_CSS_PX_PER_SEC, 328);
  assert.equal(MOBILE_ROAD_SPEED_SCALE, 0.8);
  assert.equal(getRoadSpeedPxPerSec(DESKTOP_METRICS.width), 328);
  assert.ok(Math.abs(getRoadSpeedPxPerSec(MOBILE_METRICS.width) - 328 * 0.8) < 1e-6);
  assert.equal(REDUCED_MOTION_TIME_SCALE, 0.6);
  assert.ok(
    Math.abs(ROAD_SPEED_CSS_PX_PER_SEC * REDUCED_MOTION_TIME_SCALE - 328 * 0.6) < 1e-6,
    'reduced-motion effective road speed should match 328 * 0.6 (~196.8 px/s)'
  );
  assert.ok(
    ROAD_SPEED_CSS_PX_PER_SEC * REDUCED_MOTION_TIME_SCALE < ROAD_SPEED_CSS_PX_PER_SEC,
    'reduced-motion effective road speed should remain strictly slower than standard cruising speed'
  );
  assert.equal(WHEEL_SPIN_PHASE_PER_PX, 0.115);
  assert.ok(
    ROAD_SPEED_CSS_PX_PER_SEC * (1 / 60) * WHEEL_SPIN_PHASE_PER_PX < 0.75,
    'wheel spin step at 60fps should stay below 0.75 phase/frame to prevent 2-frame Nyquist strobing'
  );
  assert.equal(CLOUD_PARALLAX_FACTOR, 0.03);
  assert.equal(SKYLINE_PARALLAX_FACTOR, 0.075);
  assert.equal(MIDSTREET_PARALLAX_FACTOR, 1.0);
  assert.equal(LANE_CHANGE_DURATION_SEC, 0.46);
  assert.equal(URGENT_LANE_CHANGE_DURATION_SEC, 0.32);
  assert.equal(LANE_CHANGE_PRE_SIGNAL_SEC, 0.12);
  assert.deepEqual(
    [VEHICLE_SPECS.scooter.minRelSpeed, VEHICLE_SPECS.scooter.maxRelSpeed],
    [90, 106]
  );
  assert.deepEqual(
    [VEHICLE_SPECS.sedan.minRelSpeed, VEHICLE_SPECS.sedan.maxRelSpeed],
    [102, 118]
  );
  assert.deepEqual(
    [VEHICLE_SPECS.bus.minRelSpeed, VEHICLE_SPECS.bus.maxRelSpeed],
    [118, 134]
  );
  assert.equal(streetA, roadA);
  assert.ok(Math.abs(skyA - scrollA * 0.075) < 1e-6);
  assert.ok(Math.abs(streetA - scrollA) < 1e-6);

  // Seamless periodic wrap across tile boundaries (both positive and negative inputs)
  const skyWrap = computeParallaxOffset(
    scrollA + tileW / SKYLINE_PARALLAX_FACTOR,
    SKYLINE_PARALLAX_FACTOR,
    tileW
  );
  assert.ok(Math.abs(skyA - skyWrap) < 1e-6);

  const streetWrap = computeParallaxOffset(scrollA + tileW * 7, MIDSTREET_PARALLAX_FACTOR, tileW);
  assert.ok(Math.abs(streetA - streetWrap) < 1e-6);

  const negOffset = computeParallaxOffset(-125, MIDSTREET_PARALLAX_FACTOR, tileW);
  assert.ok(negOffset >= 0 && negOffset < tileW);
});

test('computeFooterParallaxLayout frames 2 distinct road lanes, curb, and anchors cleanly across Desktop & Mobile', () => {
  const desktop = computeFooterParallaxLayout(DESKTOP_METRICS);
  assert.equal(desktop.pixelSize, 3);
  assert.ok(desktop.roadTopY > DESKTOP_METRICS.contactBottom);
  assert.ok(desktop.laneYs[0] > desktop.roadTopY);
  assert.ok(desktop.centerlineY > desktop.laneYs[0]);
  assert.ok(desktop.laneYs[1] > desktop.centerlineY);
  assert.ok(desktop.laneYs[1] < DESKTOP_METRICS.colophonTop);
  assert.ok(desktop.laneYs[1] - desktop.laneYs[0] >= 24, 'desktop lanes should be clearly separated');
  assert.ok(desktop.heroBaseX >= 360 && desktop.heroBaseX <= 480);
  assert.ok(
    Math.abs(desktop.streetDrawY + desktop.streetTileH * CURB_V - desktop.roadTopY) <= 2,
    'sidewalk curb lip should lock cleanly onto roadTopY'
  );
  assert.ok(desktop.skylineDrawY < desktop.streetDrawY, 'skyline should rise behind shophouse roofs');

  const mobile = computeFooterParallaxLayout(MOBILE_METRICS);
  assert.equal(mobile.pixelSize, 2);
  assert.ok(mobile.roadTopY > MOBILE_METRICS.contactBottom);
  assert.ok(mobile.laneYs[0] > mobile.roadTopY);
  assert.ok(mobile.centerlineY > mobile.laneYs[0]);
  assert.ok(mobile.laneYs[1] > mobile.centerlineY);
  assert.ok(mobile.laneYs[1] < MOBILE_METRICS.colophonTop);
  assert.ok(mobile.laneYs[1] - mobile.laneYs[0] >= 16, 'mobile lanes should be clearly separated');
  assert.ok(mobile.heroBaseX >= 95 && mobile.heroBaseX <= 125);

  // Degenerate metrics guard
  const zero = computeFooterParallaxLayout({
    width: 0,
    height: 0,
    contactBottom: 0,
    colophonTop: 0,
  });
  assert.equal(zero.width, 0);
  assert.equal(zero.roadActiveH, 0);
});

test('traffic spawner & spacing governor never create a side-by-side double-lane blockade across 90s on Desktop & Mobile', () => {
  for (const [label, metrics] of [
    ['desktop', DESKTOP_METRICS],
    ['mobile', MOBILE_METRICS],
  ] as const) {
    for (const seed of [0x51a1904b, 0x1337c0de, 0x2026cafe]) {
      const sim = createTrafficSimulation(metrics, seed);
      assert.equal(
        hasSideBySideBlockade(sim.vehicles, sim.hero.widthPx),
        false,
        `${label} seed=${seed} initial snapshot must not have a blockade`
      );

      const seenKinds = new Set<string>(sim.vehicles.map((v) => v.kind));
      const dt = 1 / 60;
      const steps = 90 * 60;

      for (let i = 0; i < steps; i++) {
        stepTrafficSimulation(sim, dt);
        for (const v of sim.vehicles) {
          seenKinds.add(v.kind);
        }

        assert.equal(
          hasSideBySideBlockade(sim.vehicles, sim.hero.widthPx),
          false,
          `${label} seed=${seed} created side-by-side blockade at t=${sim.simTime.toFixed(2)}s`
        );

        // Also assert same-lane vehicles never overlap each other
        for (let a = 0; a < sim.vehicles.length; a++) {
          for (let b = a + 1; b < sim.vehicles.length; b++) {
            if (sim.vehicles[a].lane !== sim.vehicles[b].lane) continue;
            const gap = computeLongitudinalGap(
              sim.vehicles[a].x,
              sim.vehicles[a].widthPx,
              sim.vehicles[b].x,
              sim.vehicles[b].widthPx
            );
            assert.ok(
              gap > 0,
              `${label} same-lane vehicles overlapped at t=${sim.simTime.toFixed(2)}s (gap=${gap})`
            );
          }
        }
      }

      assert.ok(seenKinds.has('scooter'), `${label} should spawn Saigon scooters`);
      assert.ok(seenKinds.has('sedan'), `${label} should spawn urban sedans/taxis`);
      assert.ok(seenKinds.has('bus'), `${label} should spawn iconic Saigon 51B city buses`);
    }
  }
});

test('hero moto AI detects ahead traffic, pre-signals, smoothly switches lanes (0 <-> 1), and achieves 0 collisions over 120s', () => {
  // Direct unit check on chooseHeroTargetLane
  const simCheck = createTrafficSimulation(DESKTOP_METRICS, 42);
  simCheck.hero.laneY = 1;
  simCheck.hero.targetLane = 1;
  simCheck.hero.x = 432;
  const aheadBlocker: TrafficVehicle = {
    id: 99,
    kind: 'sedan',
    variant: 2,
    lane: 1,
    x: 432 + 220,
    widthPx: 102,
    baseRelSpeed: 110,
    relSpeed: 110,
    wheelPhase: 0,
  };
  const decision = chooseHeroTargetLane(simCheck.hero, [aheadBlocker], simCheck.pixelSize);
  assert.equal(decision.targetLane, 0, 'hero AI should switch from lane 1 to open lane 0');
  assert.equal(decision.urgent, false, 'early trigger should initiate a calm proactive weave');
  assert.equal(decision.shouldSurge, true);

  // Full 120-second high-speed simulation across Desktop & Mobile and multiple seeds with 0 collisions
  for (const [label, metrics] of [
    ['desktop', DESKTOP_METRICS],
    ['mobile', MOBILE_METRICS],
  ] as const) {
    const expectedRoadSpeed = getRoadSpeedPxPerSec(metrics.width);
    for (const seed of [0x51a1904b, 0x1337c0de, 0x2026cafe]) {
      const sim = createTrafficSimulation(metrics, seed);
      const initialScroll = sim.worldScrollPx;
      const dt = 1 / 60;
      const totalSeconds = 120;
      const totalSteps = totalSeconds * 60;

      let sawLane0 = false;
      let sawLane1 = false;
      let sawMidTransition = false;
      let sawTurnSignal = false;
      let sawPreSignal = false;

      for (let i = 0; i < totalSteps; i++) {
        stepTrafficSimulation(sim, dt);

        assert.equal(
          hasHeroCollision(sim),
          false,
          `${label} seed=${seed} hero collided at t=${sim.simTime.toFixed(2)}s (hero x=${sim.hero.x.toFixed(1)}, laneY=${sim.hero.laneY.toFixed(2)})`
        );

        if (sim.hero.laneY <= 0.05) sawLane0 = true;
        if (sim.hero.laneY >= 0.95) sawLane1 = true;
        if (sim.hero.laneY > 0.15 && sim.hero.laneY < 0.85) sawMidTransition = true;
        if (sim.hero.turnSignal !== 0) sawTurnSignal = true;
        if (
          sim.hero.turnSignal !== 0 &&
          sim.hero.laneChangeDelayRemaining > 0 &&
          Math.abs(sim.hero.laneY - sim.hero.laneFrom) < 1e-6
        ) {
          sawPreSignal = true;
        }
      }

      assert.ok(sawLane0 && sawLane1, `${label} hero should actively use both lanes 0 and 1`);
      assert.ok(sawMidTransition, `${label} hero should interpolate smoothly across laneY`);
      assert.ok(sawTurnSignal, `${label} hero should blink turn signal during lane changes`);
      assert.ok(sawPreSignal, `${label} hero should briefly pre-signal before gliding across lanes`);
      assert.ok(
        sim.hero.laneChangeCount >= 8,
        `${label} seed=${seed} expected lively weaving (>= 8 lane changes in 120s), got ${sim.hero.laneChangeCount}`
      );
      assert.ok(
        Math.abs(sim.worldScrollPx - initialScroll - totalSeconds * expectedRoadSpeed) < 1e-2
      );
    }
  }
});

test('lane-change choreography pre-signals before gliding, skips delay when urgent, and keeps lateral speed well below forward speed', () => {
  // 1) Proactive non-urgent lane change: turn signal leads lateral movement by ~0.12s
  const calmSim = createTrafficSimulation(DESKTOP_METRICS, 101);
  calmSim.spawnCooldown = 99;
  calmSim.vehicles = [
    {
      id: 1,
      kind: 'sedan',
      variant: 2,
      lane: 1,
      x: calmSim.hero.x + 220, // edge-to-edge ~127px: inside lookahead (210) and outside urgent (80)
      widthPx: 102,
      baseRelSpeed: 110,
      relSpeed: 110,
      wheelPhase: 0,
    },
  ];

  // After 0.08s (< 0.12s pre-signal), blinker is active while bike remains in lane 1
  stepTrafficSimulation(calmSim, 0.08);
  assert.equal(calmSim.hero.turnSignal, -1, 'blinker should activate immediately toward upper lane');
  assert.equal(calmSim.hero.laneY, 1, 'bike should hold lane during pre-signal beat');
  assert.ok(calmSim.hero.laneChangeDelayRemaining > 0);

  // After another 0.25s (total 0.33s: 0.21s into 0.46s glide), bike is gliding smoothly mid-lane
  stepTrafficSimulation(calmSim, 0.25);
  assert.ok(
    calmSim.hero.laneY > 0.1 && calmSim.hero.laneY < 0.9,
    `bike should glide smoothly mid-lane after pre-signal, got laneY=${calmSim.hero.laneY.toFixed(2)}`
  );

  // After completing the remaining 0.4s, bike settles cleanly in lane 0 with blinker off
  stepTrafficSimulation(calmSim, 0.4);
  assert.equal(calmSim.hero.laneY, 0);
  assert.equal(calmSim.hero.turnSignal, 0);

  // 2) Urgent evasive lane change: skips pre-signal delay and swerves immediately
  const urgentSim = createTrafficSimulation(DESKTOP_METRICS, 102);
  urgentSim.spawnCooldown = 99;
  urgentSim.vehicles = [
    {
      id: 2,
      kind: 'sedan',
      variant: 0,
      lane: 1,
      x: urgentSim.hero.x + 150, // edge-to-edge ~57px: inside urgentThreshold (80)
      widthPx: 102,
      baseRelSpeed: 110,
      relSpeed: 110,
      wheelPhase: 0,
    },
  ];
  stepTrafficSimulation(urgentSim, 0.05);
  assert.equal(urgentSim.hero.laneChangeDelayRemaining, 0, 'urgent weave must skip pre-signal delay');
  assert.ok(urgentSim.hero.laneY < 1, 'urgent weave must begin moving laterally immediately');

  // 3) Verify peak lateral speed on desktop stays well below forward road speed (< 0.6x)
  const layout = computeFooterParallaxLayout(DESKTOP_METRICS);
  const laneDeltaPx = layout.laneYs[1] - layout.laneYs[0];
  const peakLateralSpeedPxPerSec = (laneDeltaPx * 1.5) / LANE_CHANGE_DURATION_SEC;
  const forwardSpeedPxPerSec = getRoadSpeedPxPerSec(DESKTOP_METRICS.width);
  assert.ok(
    peakLateralSpeedPxPerSec < forwardSpeedPxPerSec * 0.6,
    `peak lateral speed (${peakLateralSpeedPxPerSec.toFixed(1)} px/s) should stay well below forward speed (${forwardSpeedPxPerSec} px/s)`
  );
});

test('sortVehiclesByDepth strictly orders upper-lane vehicles behind weaving hero behind lower-lane vehicles', () => {
  const sim = createTrafficSimulation(DESKTOP_METRICS, 7);
  sim.vehicles = [
    {
      id: 1,
      kind: 'bus',
      variant: 0,
      lane: 1,
      x: 600,
      widthPx: 162,
      baseRelSpeed: 58,
      relSpeed: 58,
      wheelPhase: 0,
    },
    {
      id: 2,
      kind: 'scooter',
      variant: 0,
      lane: 0,
      x: 500,
      widthPx: 60,
      baseRelSpeed: 45,
      relSpeed: 45,
      wheelPhase: 0,
    },
  ];
  sim.hero.laneY = 0.52;

  const sorted = sortVehiclesByDepth(sim);
  assert.equal(sorted.length, 3);
  assert.equal(sorted[0].vehicle?.id, 2, 'lane 0 vehicle must render first (behind)');
  assert.equal(sorted[1].isHero, true, 'mid-weave hero (laneY=0.52) must render in the middle');
  assert.equal(sorted[2].vehicle?.id, 1, 'lane 1 vehicle must render last (in front)');

  // Verify viewport resize sync updates pixelSize and heroBaseX cleanly
  syncTrafficSimulationViewport(sim, MOBILE_METRICS);
  assert.equal(sim.pixelSize, 2);
  assert.ok(sim.hero.baseX < 140);
  assert.ok(getMinOppositeLaneStaggerPx(2) < getMinOppositeLaneStaggerPx(3));
});

test('theme palettes, 4-layer seamless asset URLs, anchors, and SSR-safe loader remain consistent', () => {
  assert.deepEqual(DARK_FOOTER_PALETTE.bgRgb, [11, 14, 17]);
  assert.deepEqual(LIGHT_FOOTER_PALETTE.bgRgb, [247, 248, 250]);
  assert.equal(DARK_FOOTER_PALETTE.skyStops[0], '#0B0E11');
  assert.equal(LIGHT_FOOTER_PALETTE.skyStops[0], '#F7F8FA');
  assert.equal(DARK_FOOTER_PALETTE.motoPrimary, '#E84A27');
  assert.equal(LIGHT_FOOTER_PALETTE.motoPrimary, '#C43414');
  assert.equal(FOOTER_TILE_WIDTH, 640);
  assert.equal(FOOTER_TILE_HEIGHT, 180);
  assert.equal(STATIC_SCENE_TIME, 18.4);

  assert.equal(FOOTER_SCENE_ASSETS.skylineDark, '/assets/pixel-scenes/footer-skyline-dark.webp');
  assert.equal(FOOTER_SCENE_ASSETS.skylineLight, '/assets/pixel-scenes/footer-skyline-light.webp');
  assert.equal(FOOTER_SCENE_ASSETS.midstreetDark, '/assets/pixel-scenes/footer-midstreet-dark.webp');
  assert.equal(
    FOOTER_SCENE_ASSETS.midstreetLight,
    '/assets/pixel-scenes/footer-midstreet-light.webp'
  );

  assert.equal(LAMP_ANCHORS.length, 4);
  assert.equal(WINDOW_ANCHORS.length, 5);
  let prevU = -1;
  for (const lamp of LAMP_ANCHORS) {
    assert.ok(lamp.u > prevU && lamp.u <= 1);
    prevU = lamp.u;
    assert.ok(lamp.v >= 0 && lamp.v < LAMP_POOL_V);
    assert.ok(lamp.radius > 0 && lamp.radius < 0.25);
  }
  assert.ok(LAMP_POOL_V < CURB_V && CURB_V <= 1);
  for (const win of WINDOW_ANCHORS) {
    assert.ok(win.u >= 0 && win.u + win.w <= 1);
    assert.ok(win.v >= 0 && win.v + win.h <= 1);
  }

  const detach = ensureFooterSceneAssets(() => {});
  assert.equal(typeof detach, 'function');
  detach();
});

test('WCAG AA readability scrim bands keep distant skyline legible while protecting contact ledger roofs and colophon across Desktop & Mobile', () => {
  const desktopBands = computeReadabilityScrimBands(DESKTOP_METRICS);
  assert.ok(desktopBands.roofGuardStart - desktopBands.skylineFadeStart >= 90);
  assert.ok(desktopBands.roofGuardEnd > desktopBands.roofGuardStart);
  assert.ok(desktopBands.roofGuardEnd <= desktopBands.topFadeStart);
  assert.ok(desktopBands.topFadeEnd - desktopBands.topFadeStart >= 56);
  assert.ok(desktopBands.colophonFadeEnd - desktopBands.colophonFadeStart >= 28);
  assert.ok(
    desktopBands.colophonFadeStart - desktopBands.topFadeEnd >= 60,
    'desktop corridor should leave a wide un-veiled band for street, road, and vehicles'
  );

  const mobileBands = computeReadabilityScrimBands(MOBILE_METRICS);
  assert.ok(mobileBands.roofGuardStart - mobileBands.skylineFadeStart >= 90);
  assert.ok(mobileBands.roofGuardEnd <= mobileBands.topFadeStart);
  assert.ok(mobileBands.topFadeEnd - mobileBands.topFadeStart >= 45);
  assert.ok(mobileBands.colophonFadeEnd - mobileBands.colophonFadeStart >= 28);
  assert.ok(
    mobileBands.colophonFadeStart - mobileBands.topFadeEnd >= 40,
    'mobile corridor should leave an open un-veiled band for street and vehicles'
  );

  // Verify softened skyline veil (~0.50 Dark / ~0.56 Light) and full textVeil over colonial roofs
  for (const metrics of [DESKTOP_METRICS, MOBILE_METRICS]) {
    const bands = computeReadabilityScrimBands(metrics);
    const skyMidY = (bands.skylineFadeStart + bands.roofGuardStart) * 0.5;
    const roofMidY = (bands.roofGuardEnd + bands.topFadeStart) * 0.5;

    for (const palette of [DARK_FOOTER_PALETTE, LIGHT_FOOTER_PALETTE]) {
      assert.equal(sampleTopScrimAlpha(0, metrics, palette), 1);
      assert.ok(
        Math.abs(sampleTopScrimAlpha(skyMidY, metrics, palette) - palette.skylineScrimAlpha) < 1e-6,
        'skyline band should hold gentle skylineScrimAlpha so Bitexco/Landmark 81/Petronas remain clearly visible'
      );
      assert.ok(
        palette.skylineScrimAlpha >= 0.45 && palette.skylineScrimAlpha <= 0.62,
        'skylineScrimAlpha should stay in visible WCAG AA sweet spot'
      );
      assert.ok(
        Math.abs(sampleTopScrimAlpha(roofMidY, metrics, palette) - palette.scrimAlpha) < 1e-6,
        'shophouse roof overlap behind Phone row should hold full WCAG AA scrimAlpha'
      );
      assert.equal(sampleTopScrimAlpha(bands.topFadeEnd + 2, metrics, palette), 0);
    }
  }

  const behindLedger = computeLampHaloAttenuation(
    DESKTOP_METRICS.contactBottom - 40,
    DESKTOP_METRICS
  );
  assert.equal(behindLedger.allowPostScrimGlint, false);
  assert.ok(behindLedger.intensity > 0.15 && behindLedger.intensity <= 0.35);
  assert.ok(behindLedger.radiusScale < 0.85);

  const openCorridor = computeLampHaloAttenuation(
    MOBILE_METRICS.contactBottom + 24,
    MOBILE_METRICS
  );
  assert.equal(openCorridor.allowPostScrimGlint, true);
  assert.equal(openCorridor.intensity, 1);
  assert.equal(openCorridor.radiusScale, 1);
});
