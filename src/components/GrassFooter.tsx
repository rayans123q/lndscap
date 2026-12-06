import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';

interface GrassBlade {
  x: number;
  baseWidth: number;
  maxHeight: number;
  cutRatio: number;
  targetCut: number;
  bend: number;
  lean: number;
  phase: number;
  layer: number;
}

interface ClippingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  angle: number;
  spin: number;
  alpha: number;
  colorIdx: number;
}

const CLIPPING_COLORS = ['#b9ea68', '#95d24c', '#74b83b', '#5a9931'];

export function GrassFooter() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cursorElRef = useRef<HTMLDivElement | null>(null);
  const bladesRef = useRef<GrassBlade[]>([]);
  const particlesRef = useRef<ClippingParticle[]>([]);
  const gradientsRef = useRef<(CanvasGradient | string)[]>([]);
  const growStartRef = useRef<number>(performance.now());
  const isVisibleRef = useRef<boolean>(false);
  const hasGrownOnceRef = useRef<boolean>(false);
  const pointerRef = useRef<{
    x: number;
    y: number;
    prevX: number;
    active: boolean;
  }>({
    x: -200,
    y: -200,
    prevX: -200,
    active: false,
  });

  const [cursorVisible, setCursorVisible] = useState<boolean>(false);

  const buildSceneData = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number
  ) => {
    const g0 = ctx.createLinearGradient(0, height, 0, height * 0.08);
    g0.addColorStop(0, '#182c13');
    g0.addColorStop(0.55, '#3b6829');
    g0.addColorStop(1, '#68a642');

    const g1 = ctx.createLinearGradient(0, height, 0, height * 0.06);
    g1.addColorStop(0, '#1e3817');
    g1.addColorStop(0.55, '#4d8432');
    g1.addColorStop(1, '#84c452');

    const g2 = ctx.createLinearGradient(0, height, 0, height * 0.04);
    g2.addColorStop(0, '#24421b');
    g2.addColorStop(0.55, '#5fa13a');
    g2.addColorStop(1, '#a9e262');

    gradientsRef.current = [g0, g1, g2];

    const count = Math.max(165, Math.min(420, Math.round(width * 0.34)));
    const next: GrassBlade[] = [];
    for (let i = 0; i < count; i++) {
      const x = (i / Math.max(1, count - 1)) * width + (Math.random() - 0.5) * 6;
      next.push({
        x,
        baseWidth: 3.1 + Math.random() * 2.9,
        maxHeight: height * (0.6 + Math.random() * 0.36),
        cutRatio: 1,
        targetCut: 1,
        bend: 0,
        lean: (Math.random() - 0.5) * 24,
        phase: Math.random() * Math.PI * 2,
        layer: i % 3,
      });
    }
    bladesRef.current = next;
    particlesRef.current = [];
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = stage.clientWidth || 1200;
    let height = stage.clientHeight || 220;
    let rafId = 0;
    let running = false;
    const startTime = performance.now();

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(160, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildSceneData(ctx, width, height);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (now: number) => {
      if (!isVisibleRef.current && !pointerRef.current.active) {
        running = false;
        return;
      }

      const elapsed = (now - startTime) * 0.001;
      const growElapsed = hasGrownOnceRef.current
        ? (now - growStartRef.current) * 0.001
        : 0;

      ctx.clearRect(0, 0, width, height);

      const blades = bladesRef.current;
      const ptr = pointerRef.current;
      const ptrSpeed = ptr.x - ptr.prevX;
      const regrowRate = prefersReduced ? 0 : 0.00055;

      // Update simulation once per blade
      for (let i = 0; i < blades.length; i++) {
        const b = blades[i];
        const delay = ((i % 13) / 13) * 0.45;
        const growProgress = prefersReduced
          ? 1
          : Math.max(0, Math.min(1, (growElapsed - delay) / 0.72));
        const easedGrow = 1 - Math.pow(1 - growProgress, 3);

        if (ptr.active && growProgress > 0.35 && easedGrow > 0.05) {
          const dx = b.x - ptr.x;
          const absDx = dx < 0 ? -dx : dx;
          if (absDx < 52) {
            const falloff = 1 - absDx / 52;
            b.bend += (ptrSpeed * 0.55 * falloff - b.bend) * 0.25;

            const currentTopY = height - b.maxHeight * easedGrow * b.cutRatio;
            if (ptr.y <= height + 24 && ptr.y >= currentTopY - 42) {
              const targetH = Math.max(height * 0.16, height - ptr.y + 6);
              const nextTarget = Math.max(
                0.18,
                Math.min(1, targetH / Math.max(1, b.maxHeight * easedGrow))
              );
              if (nextTarget < b.targetCut - 0.03) {
                b.targetCut = nextTarget;
                if (!prefersReduced && particlesRef.current.length < 90 && Math.random() < 0.36) {
                  particlesRef.current.push({
                    x: b.x + (Math.random() - 0.5) * 6,
                    y: Math.max(14, currentTopY + 4),
                    vx: ptrSpeed * 0.22 + (Math.random() - 0.5) * 4.6,
                    vy: -2.4 - Math.random() * 3.8,
                    len: 5 + Math.random() * 6,
                    angle: Math.random() * Math.PI,
                    spin: (Math.random() - 0.5) * 0.24,
                    alpha: 0.96,
                    colorIdx: i % CLIPPING_COLORS.length,
                  });
                }
              }
            }
          } else {
            b.bend *= 0.88;
          }
        } else {
          b.bend *= 0.88;
          if (b.targetCut < 1) {
            b.targetCut = Math.min(1, b.targetCut + regrowRate);
          }
        }

        // Smooth velocity easing on cut height so cutting feels crisp yet fluid
        b.cutRatio += (b.targetCut - b.cutRatio) * 0.32;
      }

      // Batch all blades by 3 layers (only 3 fill calls total per frame!)
      const gradients = gradientsRef.current;
      for (let layer = 0; layer < 3; layer++) {
        ctx.fillStyle = gradients[layer] || '#68a642';
        ctx.beginPath();
        for (let i = layer; i < blades.length; i += 3) {
          const b = blades[i];
          const delay = ((i % 13) / 13) * 0.45;
          const growProgress = prefersReduced
            ? 1
            : Math.max(0, Math.min(1, (growElapsed - delay) / 0.72));
          const easedGrow = 1 - Math.pow(1 - growProgress, 3);
          if (easedGrow <= 0.02) continue;

          const bladeH = b.maxHeight * easedGrow * b.cutRatio;
          const sway = prefersReduced
            ? 0
            : Math.sin(elapsed * (1.8 + layer * 0.28) + b.phase) *
              (4.5 + layer * 1.8) *
              b.cutRatio *
              easedGrow;
          const bendOffset = Math.max(-28, Math.min(28, b.bend));
          const tipX = b.x + b.lean * b.cutRatio * easedGrow + sway + bendOffset;
          const tipY = height - bladeH;
          const ctrlX = b.x + (b.lean * 0.38 + sway * 0.45 + bendOffset * 0.4) * b.cutRatio * easedGrow;
          const ctrlY = height - bladeH * 0.52;
          const halfW = b.baseWidth * 0.5;

          ctx.moveTo(b.x - halfW, height + 2);
          ctx.quadraticCurveTo(ctrlX - halfW * 0.35, ctrlY, tipX, tipY);
          ctx.quadraticCurveTo(ctrlX + halfW * 0.45, ctrlY, b.x + halfW, height + 2);
        }
        ctx.fill();
      }

      // Crisp clean shear arc glint when moving
      if (ptr.active && Math.abs(ptrSpeed) > 1.2) {
        ctx.strokeStyle = 'rgba(194, 240, 95, 0.38)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ptr.prevX, ptr.y);
        ctx.lineTo(ptr.x, ptr.y);
        ctx.stroke();
      }

      // Draw flying clipped blade pieces without save/restore overhead
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.26;
        p.vx *= 0.985;
        p.angle += p.spin;
        p.alpha -= 0.026;

        if (p.alpha <= 0.02 || p.y > height + 10) {
          particles.splice(i, 1);
          continue;
        }

        const cos = Math.cos(p.angle) * (p.len * 0.5);
        const sin = Math.sin(p.angle) * (p.len * 0.5);
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = CLIPPING_COLORS[p.colorIdx];
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - cos, p.y - sin);
        ctx.lineTo(p.x + cos, p.y + sin);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      ptr.prevX = ptr.x;
      rafId = window.requestAnimationFrame(drawFrame);
    };

    const startLoop = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisibleRef.current = entry.isIntersecting;
            if (entry.isIntersecting) {
              if (!hasGrownOnceRef.current) {
                hasGrownOnceRef.current = true;
                growStartRef.current = performance.now();
              }
              startLoop();
            }
          });
        },
        { threshold: 0.01, rootMargin: '260px 0px' }
      );
      observer.observe(stage);
    } else {
      isVisibleRef.current = true;
      hasGrownOnceRef.current = true;
      startLoop();
    }

    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - pointerRef.current.prevX;
    const angle = Math.max(-36, Math.min(36, dx * 1.3 - 14));

    pointerRef.current.x = x;
    pointerRef.current.y = y;
    pointerRef.current.active = true;

    if (!cursorVisible) {
      setCursorVisible(true);
    }
    if (cursorElRef.current) {
      cursorElRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg)`;
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    setCursorVisible(false);
  };

  return (
    <div className="grass-footer-shell">
      <div
        ref={stageRef}
        className={`grass-interactive-stage${cursorVisible ? ' has-shears' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
      >
        <div className="grass-wordmark-backdrop" aria-hidden="true">
          <span className="grass-giant-wordmark">Greenspace</span>
        </div>

        <canvas
          ref={canvasRef}
          className="grass-canvas"
          aria-label="Interactive lawn turf canvas. Move cursor across blades to trim."
        />

        {cursorVisible && (
          <div
            ref={cursorElRef}
            className="grass-shears-cursor is-snipping"
            aria-hidden="true"
          >
            <svg width="34" height="34" viewBox="0 0 64 64" fill="none">
              <path
                d="M18 46L48 14L40 34L18 46Z"
                fill="#d8e3da"
                stroke="#111612"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M16 18L46 50L38 30L16 18Z"
                fill="#c2f05f"
                stroke="#111612"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <circle cx="34" cy="33" r="3.5" fill="#111612" stroke="#eff3f1" strokeWidth="1.5" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
