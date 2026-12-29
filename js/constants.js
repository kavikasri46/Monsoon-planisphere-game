(function (global) {
  const MP = (global.MP = global.MP || {});

  // Planisphere-projected polar positions of Ursa Major around the North Celestial Pole (Polaris).
  // Preserves the true Merak → Dubhe → Polaris pointer sightline and iconic dipper silhouette
  // while gently expanding angular spacing (classic astrolabe rete relief) so all 7 pierced brass
  // star apertures have crisp visual clearance and read unmistakably on the water reflection.
  const POLAR_SCALE = 0.87 / 41.2;
  const BASE_URSA_OFFSET_DEG = -42; // cradles dipper majestically across the upper star window

  function polarToXY(rhoDeg, deltaRaDeg, extraDeg) {
    const rad = ((deltaRaDeg + (extraDeg || 0)) * Math.PI) / 180;
    const r = rhoDeg * POLAR_SCALE;
    return {
      x: r * Math.sin(rad),
      y: -r * Math.cos(rad),
      r,
      angle: rad,
    };
  }

  const URSA_RAW = [
    { id: 'dubhe',  name: 'Dubhe',  bayer: 'α UMa', sanskrit: 'Kratu',    rho: 25.0, ra: 0.0,  mag: 1.79, size: 4.5, tint: '#ffe3b3' },
    { id: 'merak',  name: 'Merak',  bayer: 'β UMa', sanskrit: 'Pulaha',   rho: 35.5, ra: -0.6, mag: 2.37, size: 3.8, tint: '#e4f3ff' },
    { id: 'phecda', name: 'Phecda', bayer: 'γ UMa', sanskrit: 'Pulastya', rho: 39.2, ra: 18.0, mag: 2.44, size: 3.7, tint: '#eaf6ff' },
    { id: 'megrez', name: 'Megrez', bayer: 'δ UMa', sanskrit: 'Atri',     rho: 30.8, ra: 24.5, mag: 3.31, size: 3.2, tint: '#e8f4ff' },
    { id: 'alioth', name: 'Alioth', bayer: 'ε UMa', sanskrit: 'Angiras',  rho: 31.8, ra: 40.5, mag: 1.77, size: 4.6, tint: '#eff8ff' },
    { id: 'mizar',  name: 'Mizar',  bayer: 'ζ UMa', sanskrit: 'Vasistha', rho: 33.8, ra: 54.0, mag: 2.27, size: 3.9, tint: '#e8f6ff' },
    { id: 'alkaid', name: 'Alkaid', bayer: 'η UMa', sanskrit: 'Marichi',  rho: 41.2, ra: 66.0, mag: 1.86, size: 4.3, tint: '#d8efff' },
  ];

  // Build normalized Ursa coordinates in target (aligned) frame
  const URSA_STARS = URSA_RAW.map((s) => {
    const p = polarToXY(s.rho, s.ra, BASE_URSA_OFFSET_DEG);
    return Object.assign({}, s, p);
  });

  // Tiny authentic companion star Alcor (Arundhati) beside Mizar
  const ALCOR = Object.assign(
    { id: 'alcor', name: 'Alcor', sanskrit: 'Arundhati', size: 1.7, tint: '#d9ecff' },
    polarToXY(35.0, 56.2, BASE_URSA_OFFSET_DEG)
  );

  // Constellation edges (indices into URSA_STARS)
  // Bowl: Dubhe(0)-Merak(1)-Phecda(2)-Megrez(3)-Dubhe(0)
  // Handle: Megrez(3)-Alioth(4)-Mizar(5)-Alkaid(6)
  const URSA_EDGES = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [3, 4],
    [4, 5],
    [5, 6],
  ];

  // Pointer sightline ray: Merak(1) → Dubhe(0) → Polaris (center 0,0) → North Sluice (0, -1)
  const POINTER_RAY_ANGLE = Math.atan2(
    URSA_STARS[0].y - URSA_STARS[1].y,
    URSA_STARS[0].x - URSA_STARS[1].x
  );

  // Wait: exact north-up target angle for the inner meridian/sightline bridge
  // Target angle of inner ring is 0 (vertical north axis pointing straight to the sluice gate!)
  const PALETTE = {
    waterDeep: '#0d1d26',
    waterMid: '#16313d',
    waterShallow: '#214552',
    mist: 'rgba(130, 174, 186, 0.14)',
    stoneDark: '#232b2e',
    stoneMid: '#313c40',
    stoneEdge: '#4e5d62',
    mossDark: '#2e472d',
    mossLight: '#4c6d42',
    riceDark: '#2f583f',
    riceMid: '#4e825a',
    riceTip: '#7db585',
    brassDark: '#4f3818',
    brassMid: '#9a7132',
    brassBright: '#d6aa5c',
    brassSpec: '#fff0c4',
    lanternCore: '#ffdfa0',
    lanternGlow: 'rgba(242, 180, 92, 0.42)',
    starBlue: '#c9efff',
    starGold: '#ffe4a8',
  };

  // Ring geometry ratios relative to the main wheel outer radius R
  const WHEEL = {
    outerRim: 1.0,
    outerTrackInner: 0.785,
    starFieldRadius: 0.76,
    innerCollarOuter: 0.325,
    innerCollarInner: 0.215,
    pivotRadius: 0.084,
    // Alignment tolerances (in radians)
    outerSnapRad: (3.2 * Math.PI) / 180,
    outerMagnetRad: (10.5 * Math.PI) / 180,
    innerSnapRad: (3.5 * Math.PI) / 180,
    innerMagnetRad: (11.0 * Math.PI) / 180,
  };

  // Deterministic pseudo-random helper so foliage/stones stay stable across frames
  function seededRandom(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function normalizeAngle(rad) {
    let a = rad % (Math.PI * 2);
    if (a > Math.PI) a -= Math.PI * 2;
    if (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  MP.URSA_STARS = URSA_STARS;
  MP.ALCOR = ALCOR;
  MP.URSA_EDGES = URSA_EDGES;
  MP.BASE_URSA_OFFSET_DEG = BASE_URSA_OFFSET_DEG;
  MP.POINTER_RAY_ANGLE = POINTER_RAY_ANGLE;
  MP.PALETTE = PALETTE;
  MP.WHEEL = WHEEL;
  MP.seededRandom = seededRandom;
  MP.normalizeAngle = normalizeAngle;
  MP.clamp = clamp;
  MP.lerp = lerp;
})(window);
