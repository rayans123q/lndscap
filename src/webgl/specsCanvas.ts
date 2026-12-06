// Interactive 3D Shaded Architectural Property & Landscaped Terrain Model
interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Face3D {
  pts: Vec3[];
  baseColor: [number, number, number];
  alpha?: number;
  stroke?: string;
  lineWidth?: number;
  emissive?: boolean;
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function addSubdividedQuadY(
  faces: Face3D[],
  x0: number,
  x1: number,
  y: number,
  z0: number,
  z1: number,
  nx: number,
  nz: number,
  baseColor: [number, number, number],
  stroke?: string,
  emissive?: boolean
) {
  const dx = (x1 - x0) / nx;
  const dz = (z1 - z0) / nz;
  for (let ix = 0; ix < nx; ix++) {
    for (let iz = 0; iz < nz; iz++) {
      const ax0 = x0 + ix * dx;
      const ax1 = ax0 + dx;
      const az0 = z0 + iz * dz;
      const az1 = az0 + dz;
      faces.push({
        pts: [
          { x: ax0, y, z: az0 },
          { x: ax1, y, z: az0 },
          { x: ax1, y, z: az1 },
          { x: ax0, y, z: az1 },
        ],
        baseColor,
        stroke,
        emissive,
      });
    }
  }
}

function addClosedBox(
  faces: Face3D[],
  x0: number,
  y0: number,
  z0: number,
  x1: number,
  y1: number,
  z1: number,
  colors: {
    top: [number, number, number];
    bottom?: [number, number, number];
    front: [number, number, number];
    back?: [number, number, number];
    right: [number, number, number];
    left?: [number, number, number];
  },
  stroke?: string
) {
  const p000: Vec3 = { x: x0, y: y0, z: z0 };
  const p100: Vec3 = { x: x1, y: y0, z: z0 };
  const p110: Vec3 = { x: x1, y: y1, z: z0 };
  const p010: Vec3 = { x: x0, y: y1, z: z0 };
  const p001: Vec3 = { x: x0, y: y0, z: z1 };
  const p101: Vec3 = { x: x1, y: y0, z: z1 };
  const p111: Vec3 = { x: x1, y: y1, z: z1 };
  const p011: Vec3 = { x: x0, y: y1, z: z1 };

  // Bottom (-Y)
  faces.push({
    pts: [p000, p001, p101, p100],
    baseColor: colors.bottom ?? colors.right,
    stroke,
  });
  // Top (+Y)
  faces.push({
    pts: [p010, p110, p111, p011],
    baseColor: colors.top,
    stroke,
  });
  // Front (+Z)
  faces.push({
    pts: [p001, p101, p111, p011],
    baseColor: colors.front,
    stroke,
  });
  // Back (-Z)
  faces.push({
    pts: [p100, p000, p010, p110],
    baseColor: colors.back ?? colors.front,
    stroke,
  });
  // Right (+X)
  faces.push({
    pts: [p101, p100, p110, p111],
    baseColor: colors.right,
    stroke,
  });
  // Left (-X)
  faces.push({
    pts: [p000, p001, p011, p010],
    baseColor: colors.left ?? colors.right,
    stroke,
  });
}

function addLayeredTree(
  faces: Face3D[],
  cx: number,
  cy: number,
  cz: number,
  radius: number,
  height: number,
  colorTop: [number, number, number],
  colorMid: [number, number, number],
  colorLow: [number, number, number]
) {
  // Ground shadow disc
  const shadowPts: Vec3[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    shadowPts.push({
      x: cx + Math.cos(a) * radius * 0.92,
      y: cy + 0.008,
      z: cz + Math.sin(a) * radius * 0.92,
    });
  }
  faces.push({ pts: shadowPts, baseColor: [24, 46, 28], alpha: 0.55 });

  // Trunk
  addClosedBox(
    faces,
    cx - 0.022,
    cy,
    cz - 0.022,
    cx + 0.022,
    cy + height * 0.36,
    cz + 0.022,
    {
      top: [86, 65, 48],
      front: [72, 53, 39],
      right: [58, 42, 31],
    }
  );

  // Two-tier architectural canopy
  const sides = 8;
  const tiers = [
    { yBase: cy + height * 0.3, yPeak: cy + height * 0.72, r: radius },
    { yBase: cy + height * 0.56, yPeak: cy + height, r: radius * 0.74 },
  ];

  tiers.forEach((tier, tIdx) => {
    const apex: Vec3 = { x: cx, y: tier.yPeak, z: cz };
    const ringMidY = (tier.yBase + tier.yPeak) * 0.52;
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      const b0: Vec3 = { x: cx + Math.cos(a0) * tier.r * 0.85, y: tier.yBase, z: cz + Math.sin(a0) * tier.r * 0.85 };
      const b1: Vec3 = { x: cx + Math.cos(a1) * tier.r * 0.85, y: tier.yBase, z: cz + Math.sin(a1) * tier.r * 0.85 };
      const m0: Vec3 = { x: cx + Math.cos(a0) * tier.r, y: ringMidY, z: cz + Math.sin(a0) * tier.r };
      const m1: Vec3 = { x: cx + Math.cos(a1) * tier.r, y: ringMidY, z: cz + Math.sin(a1) * tier.r };

      faces.push({
        pts: [b0, b1, m1, m0],
        baseColor: tIdx === 0 ? colorLow : colorMid,
        stroke: 'rgba(194, 240, 95, 0.14)',
      });
      faces.push({
        pts: [m0, m1, apex],
        baseColor: tIdx === 0 ? colorMid : colorTop,
        stroke: 'rgba(194, 240, 95, 0.18)',
      });
    }
  });
}

export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let yaw = 0.72;
  const pitch = 0.54;
  let targetDragYaw = 0;
  let dragging = false;
  let lastPointerX = 0;
  let hoverBoost = 0;
  let rafId = 0;

  const staticFaces: Face3D[] = [];

  // 1. Subdivided earth plinth sides & base (prevents Z-fighting under house/lawn)
  addClosedBox(
    staticFaces,
    -0.88,
    -0.09,
    -0.78,
    0.88,
    -0.002,
    0.78,
    {
      top: [32, 52, 36],
      bottom: [18, 24, 21],
      front: [26, 33, 29],
      right: [20, 26, 23],
    },
    'rgba(194, 240, 95, 0.14)'
  );

  // 2. Subdivided striped lawn across full top plane (zero painter glitches)
  const stripes = 7;
  const lawnMinX = -0.86;
  const lawnMaxX = 0.86;
  const stripeW = (lawnMaxX - lawnMinX) / stripes;
  for (let i = 0; i < stripes; i++) {
    const sx0 = lawnMinX + i * stripeW;
    const sx1 = sx0 + stripeW;
    const bright = i % 2 === 0;
    addSubdividedQuadY(
      staticFaces,
      sx0,
      sx1,
      0.004,
      -0.76,
      0.76,
      1,
      5,
      bright ? [66, 118, 62] : [48, 92, 48]
    );
  }

  // 3. Limestone Courtyard Deck (subdivided top) & Stepped Paver Walkway
  addClosedBox(
    staticFaces,
    -0.54,
    0.004,
    0.04,
    0.58,
    0.056,
    0.45,
    {
      top: [150, 154, 146],
      front: [108, 112, 106],
      right: [90, 94, 88],
    },
    'rgba(239, 243, 241, 0.24)'
  );
  addSubdividedQuadY(
    staticFaces,
    -0.52,
    0.56,
    0.058,
    0.05,
    0.44,
    3,
    2,
    [156, 160, 152],
    'rgba(255, 255, 255, 0.1)'
  );

  // Garden flagstone stepping path
  for (let p = 0; p < 3; p++) {
    const pz0 = 0.48 + p * 0.095;
    addClosedBox(
      staticFaces,
      -0.11,
      0.004,
      pz0,
      0.11,
      0.02,
      pz0 + 0.065,
      {
        top: [164, 168, 158],
        front: [118, 122, 114],
        right: [102, 106, 98],
      },
      'rgba(255, 255, 255, 0.2)'
    );
  }

  // 4. Reflective Courtyard Pool & Timber Pergola Beams
  addSubdividedQuadY(
    staticFaces,
    0.15,
    0.5,
    0.061,
    0.14,
    0.38,
    2,
    2,
    [54, 138, 148],
    'rgba(182, 242, 248, 0.5)',
    true
  );

  // Pergola pillars + overhead rafters beside courtyard
  const pergolaCols: [number, number][] = [
    [0.16, 0.42],
    [0.54, 0.42],
  ];
  for (const [px, pz] of pergolaCols) {
    addClosedBox(
      staticFaces,
      px - 0.018,
      0.056,
      pz - 0.018,
      px + 0.018,
      0.3,
      pz + 0.018,
      {
        top: [162, 126, 90],
        front: [142, 108, 74],
        right: [116, 86, 58],
      }
    );
  }
  for (let b = 0; b < 4; b++) {
    const bx = 0.18 + b * 0.11;
    addClosedBox(
      staticFaces,
      bx - 0.014,
      0.295,
      0.08,
      bx + 0.014,
      0.32,
      0.44,
      {
        top: [176, 140, 102],
        front: [148, 114, 78],
        right: [122, 92, 62],
      }
    );
  }

  // 5. Stacked Stone Retaining Wall + Coping Cap
  addClosedBox(
    staticFaces,
    -0.84,
    0.004,
    0.46,
    -0.2,
    0.125,
    0.56,
    {
      top: [132, 136, 128],
      front: [102, 106, 100],
      right: [84, 88, 82],
    },
    'rgba(239, 243, 241, 0.25)'
  );
  addClosedBox(
    staticFaces,
    -0.855,
    0.125,
    0.448,
    -0.185,
    0.148,
    0.572,
    {
      top: [166, 170, 162],
      front: [128, 132, 124],
      right: [108, 112, 104],
    },
    'rgba(239, 243, 241, 0.34)'
  );

  // 6. Main Architectural Residence (All faces closed + windows on front & rear/side)
  addClosedBox(
    staticFaces,
    -0.48,
    0.056,
    -0.42,
    0.16,
    0.42,
    0.08,
    {
      top: [212, 218, 214],
      front: [194, 200, 196],
      back: [178, 184, 180],
      right: [154, 160, 156],
      left: [164, 170, 166],
    },
    'rgba(255, 255, 255, 0.24)'
  );

  // Warm architectural windows (front, back, and side glass)
  staticFaces.push(
    {
      pts: [
        { x: -0.4, y: 0.12, z: 0.085 },
        { x: 0.08, y: 0.12, z: 0.085 },
        { x: 0.08, y: 0.34, z: 0.085 },
        { x: -0.4, y: 0.34, z: 0.085 },
      ],
      baseColor: [240, 210, 138],
      stroke: 'rgba(255, 245, 210, 0.85)',
      emissive: true,
    },
    {
      pts: [
        { x: -0.36, y: 0.14, z: -0.425 },
        { x: 0.04, y: 0.14, z: -0.425 },
        { x: 0.04, y: 0.34, z: -0.425 },
        { x: -0.36, y: 0.34, z: -0.425 },
      ],
      baseColor: [228, 196, 126],
      stroke: 'rgba(255, 245, 210, 0.68)',
      emissive: true,
    },
    {
      pts: [
        { x: -0.485, y: 0.14, z: -0.3 },
        { x: -0.485, y: 0.14, z: -0.02 },
        { x: -0.485, y: 0.33, z: -0.02 },
        { x: -0.485, y: 0.33, z: -0.3 },
      ],
      baseColor: [228, 196, 126],
      stroke: 'rgba(255, 245, 210, 0.68)',
      emissive: true,
    }
  );

  // Cantilevered main roof slab (closed all 6 sides so soffit never disappears)
  addClosedBox(
    staticFaces,
    -0.55,
    0.42,
    -0.48,
    0.24,
    0.475,
    0.16,
    {
      top: [50, 60, 55],
      bottom: [32, 38, 35],
      front: [34, 42, 38],
      right: [26, 32, 29],
    },
    'rgba(194, 240, 95, 0.45)'
  );

  // Upper clerestory volume + roof + architectural chimney
  addClosedBox(
    staticFaces,
    -0.36,
    0.475,
    -0.36,
    0.04,
    0.63,
    -0.04,
    {
      top: [218, 224, 220],
      front: [182, 190, 185],
      right: [148, 156, 151],
    },
    'rgba(255, 255, 255, 0.28)'
  );
  addClosedBox(
    staticFaces,
    -0.41,
    0.63,
    -0.41,
    0.09,
    0.67,
    0.01,
    {
      top: [54, 64, 58],
      bottom: [34, 40, 37],
      front: [36, 44, 40],
      right: [28, 34, 31],
    },
    'rgba(194, 240, 95, 0.5)'
  );
  addClosedBox(
    staticFaces,
    -0.3,
    0.67,
    -0.28,
    -0.18,
    0.77,
    -0.18,
    {
      top: [112, 118, 114],
      front: [90, 96, 92],
      right: [72, 78, 74],
    },
    'rgba(255, 255, 255, 0.22)'
  );

  // Secondary cedar garden pavilion wing + full wrap glass
  addClosedBox(
    staticFaces,
    0.16,
    0.056,
    -0.28,
    0.54,
    0.31,
    0.1,
    {
      top: [168, 132, 94],
      front: [152, 116, 80],
      right: [126, 94, 64],
    },
    'rgba(255, 232, 198, 0.24)'
  );
  staticFaces.push(
    {
      pts: [
        { x: 0.2, y: 0.08, z: 0.105 },
        { x: 0.5, y: 0.08, z: 0.105 },
        { x: 0.5, y: 0.26, z: 0.105 },
        { x: 0.2, y: 0.26, z: 0.105 },
      ],
      baseColor: [224, 200, 138],
      stroke: 'rgba(255, 244, 204, 0.72)',
      emissive: true,
    },
    {
      pts: [
        { x: 0.545, y: 0.09, z: -0.22 },
        { x: 0.545, y: 0.09, z: 0.05 },
        { x: 0.545, y: 0.25, z: 0.05 },
        { x: 0.545, y: 0.25, z: -0.22 },
      ],
      baseColor: [214, 192, 132],
      stroke: 'rgba(255, 244, 204, 0.65)',
      emissive: true,
    }
  );
  addClosedBox(
    staticFaces,
    0.13,
    0.31,
    -0.32,
    0.59,
    0.355,
    0.16,
    {
      top: [50, 60, 55],
      bottom: [32, 38, 35],
      front: [34, 42, 38],
      right: [26, 32, 29],
    },
    'rgba(194, 240, 95, 0.38)'
  );

  // 7. Perimeter Boxwood Hedges + Glowing Path Bollards
  addClosedBox(
    staticFaces,
    -0.8,
    0.004,
    -0.66,
    -0.6,
    0.115,
    0.38,
    {
      top: [96, 166, 74],
      front: [66, 126, 54],
      right: [52, 102, 44],
    },
    'rgba(194, 240, 95, 0.22)'
  );
  addClosedBox(
    staticFaces,
    0.64,
    0.004,
    -0.58,
    0.8,
    0.115,
    0.42,
    {
      top: [96, 166, 74],
      front: [66, 126, 54],
      right: [52, 102, 44],
    },
    'rgba(194, 240, 95, 0.22)'
  );

  // Path garden lights
  const bollards: [number, number][] = [
    [-0.16, 0.52],
    [0.16, 0.62],
  ];
  for (const [lx, lz] of bollards) {
    addClosedBox(
      staticFaces,
      lx - 0.015,
      0.004,
      lz - 0.015,
      lx + 0.015,
      0.075,
      lz + 0.015,
      {
        top: [236, 250, 150],
        front: [194, 240, 95],
        right: [142, 184, 70],
      }
    );
  }

  // 8. Multi-tiered Architectural Trees
  addLayeredTree(staticFaces, -0.68, 0.004, -0.44, 0.16, 0.45, [132, 210, 92], [96, 166, 70], [68, 124, 52]);
  addLayeredTree(staticFaces, 0.7, 0.004, -0.25, 0.18, 0.5, [140, 218, 96], [102, 174, 74], [74, 132, 56]);
  addLayeredTree(staticFaces, 0.64, 0.004, 0.52, 0.14, 0.36, [122, 196, 86], [88, 154, 66], [62, 116, 48]);

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const parent = canvas.parentElement;
  const onEnter = () => {
    hoverBoost = 0.005;
  };
  const onLeave = () => {
    hoverBoost = 0;
    dragging = false;
  };
  const onPointerDown = (e: PointerEvent) => {
    dragging = true;
    lastPointerX = e.clientX;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    targetDragYaw += dx * 0.008;
  };
  const onPointerUp = () => {
    dragging = false;
  };

  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  parent?.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const lightDir = normalize({ x: 0.52, y: 0.86, z: 0.44 });

  const draw = (now: number) => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!prefersReduced && !dragging) {
      yaw += 0.0038 + hoverBoost;
    }
    const curYaw = yaw + targetDragYaw;
    const cosY = Math.cos(curYaw);
    const sinY = Math.sin(curYaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const cx = w * 0.56;
    const cy = h * 0.56;
    const scale = Math.min(w, h) * 0.56;
    const camDist = 3.6;

    const transform = (p: Vec3): Vec3 => {
      const x1 = p.x * cosY - p.z * sinY;
      const z1 = p.x * sinY + p.z * cosY;
      const y1 = p.y;
      const y2 = y1 * cosP - z1 * sinP;
      const z2 = y1 * sinP + z1 * cosP;
      return { x: x1, y: y2, z: z2 };
    };

    const project = (v: Vec3): [number, number, number] => {
      const persp = camDist / (camDist - v.z * 0.5);
      return [cx + v.x * scale * persp, cy - v.y * scale * persp, v.z];
    };

    // Subtle elevation site contour grid underneath plinth
    ctx.lineWidth = Math.max(1, w / 560);
    const gridSteps = 8;
    for (let i = 0; i <= gridSteps; i++) {
      const pos = -1.06 + (i / gridSteps) * 2.12;
      const isEdge = i === 0 || i === gridSteps;
      ctx.strokeStyle = isEdge
        ? 'rgba(194, 240, 95, 0.26)'
        : 'rgba(239, 243, 241, 0.07)';

      const a = project(transform({ x: -1.06, y: -0.095, z: pos }));
      const b = project(transform({ x: 1.06, y: -0.095, z: pos }));
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();

      const c = project(transform({ x: pos, y: -0.095, z: -1.06 }));
      const d = project(transform({ x: pos, y: -0.095, z: 1.06 }));
      ctx.beginPath();
      ctx.moveTo(c[0], c[1]);
      ctx.lineTo(d[0], d[1]);
      ctx.stroke();
    }

    // Painter's algorithm across ALL faces (zero backface drop-outs!)
    const rendered: {
      screenPts: [number, number][];
      sortZ: number;
      fill: string;
      stroke?: string;
      lineWidth: number;
    }[] = [];

    const shimmer = 0.5 + 0.5 * Math.sin(now * 0.0022);

    for (let i = 0; i < staticFaces.length; i++) {
      const f = staticFaces[i];
      const worldPts = f.pts;
      const viewPts = worldPts.map(transform);
      const n = normalize(
        cross(sub(worldPts[1], worldPts[0]), sub(worldPts[2], worldPts[0]))
      );

      const lightAmt = f.emissive
        ? 0.94 + shimmer * 0.12
        : 0.48 + Math.abs(dot(n, lightDir)) * 0.52;

      const r = Math.min(255, Math.round(f.baseColor[0] * lightAmt));
      const g = Math.min(255, Math.round(f.baseColor[1] * lightAmt));
      const b = Math.min(255, Math.round(f.baseColor[2] * lightAmt));

      let sumZ = 0;
      let maxZ = -999;
      const screenPts: [number, number][] = viewPts.map((vp) => {
        const [sx, sy, sz] = project(vp);
        sumZ += sz;
        if (sz > maxZ) maxZ = sz;
        return [sx, sy];
      });

      const avgZ = sumZ / viewPts.length;

      rendered.push({
        screenPts,
        sortZ: avgZ * 0.88 + maxZ * 0.12,
        fill: `rgba(${r}, ${g}, ${b}, ${f.alpha ?? 1})`,
        stroke: f.stroke,
        lineWidth: f.lineWidth ?? Math.max(0.8, w / 620),
      });
    }

    rendered.sort((a, b) => a.sortZ - b.sortZ);

    for (let i = 0; i < rendered.length; i++) {
      const poly = rendered[i];
      ctx.beginPath();
      ctx.moveTo(poly.screenPts[0][0], poly.screenPts[0][1]);
      for (let j = 1; j < poly.screenPts.length; j++) {
        ctx.lineTo(poly.screenPts[j][0], poly.screenPts[j][1]);
      }
      ctx.closePath();
      ctx.fillStyle = poly.fill;
      ctx.fill();
      if (poly.stroke) {
        ctx.strokeStyle = poly.stroke;
        ctx.lineWidth = poly.lineWidth;
        ctx.stroke();
      }
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    parent?.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('resize', resize);
  };
}
