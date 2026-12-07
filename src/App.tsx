import { type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { initHeroCanvas } from './webgl/heroCanvas';
import { initSpecsCanvas } from './webgl/specsCanvas';
import { GrassFooter } from './components/GrassFooter';
import { FloatingChatBubble } from './components/FloatingChatBubble';
import { FaqAccordion } from './components/FaqAccordion';
import { AnimatedNumber } from './components/AnimatedNumber';
import { SubPageView } from './components/SubPageView';
import { ScheduleOnboardingModal } from './components/ScheduleOnboardingModal';
import { type CrewServiceId, type PageRoute, SUBPAGES } from './data/pagesData';
import { getTransparentCrewImage } from './utils/cutoutCrewImage';
import houseGridImg from './assets/images/hero_house_grid_1796587317086.jpg';
import crewLawnImg from './assets/images/crew_lawn_dark_1796588562921.jpg';
import crewWallImg from './assets/images/crew_walls_dark_1796588563051.jpg';
import crewPatioImg from './assets/images/crew_patio_dark_1796588563396.jpg';
import showcaseLawnImg from './assets/images/showcase_lawn_estate_1796588027814.jpg';
import showcaseStoneImg from './assets/images/showcase_stone_patio_1796588028141.jpg';
import showcaseTwilightImg from './assets/images/showcase_twilight_garden_1796588028710.jpg';
import yardBeforeImg from './assets/images/yard_before_aligned_1796588562780.jpg';
import yardAfterImg from './assets/images/yard_after_manicured_1796588028795.jpg';
import bentoHedgesImg from './assets/images/bento_hedges_detail_1796588029818.jpg';
import claireAvatarImg from './assets/images/client_claire_portrait_1796591747521.jpg';
import marcusAvatarImg from './assets/images/client_marcus_portrait_1796591748823.jpg';
import nadiaAvatarImg from './assets/images/client_nadia_portrait_1796591748870.jpg';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

function parseRouteFromHash(): PageRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw && raw in SUBPAGES) {
    return raw as Exclude<PageRoute, 'home'>;
  }
  return 'home';
}

type CrewModeId = 'lawn' | 'walls' | 'patio';
type YardSizeLabel = 'Compact (< 3k sq ft)' | 'Standard (3k–6k sq ft)' | 'Estate (6k+ sq ft)';
type SeasonLabel = 'Spring Season' | 'Summer Season' | 'Autumn Season' | 'Single Visit';

interface BookingItem {
  service: CrewModeId;
  yardSize: YardSizeLabel;
  season: SeasonLabel;
  price: number;
  visits: number;
}

const CREW_ORDER: CrewModeId[] = ['lawn', 'walls', 'patio'];

const CRAFT_PILLARS = [
  'Weekly mowing',
  'Crisp edging',
  'Stone & wall wash',
  'Hedge shaping',
  'Seasonal cleanups',
];

const TESTIMONIALS = [
  {
    quote:
      'Washed the moss off our stone retaining wall and left crisp turf stripes before noon.',
    author: 'Claire Donovan',
    meta: 'Oakridge',
    avatar: claireAvatarImg,
  },
  {
    quote:
      'Clean steel edging every visit and zero grass clippings left anywhere on the gravel walk.',
    author: 'Marcus Halstead',
    meta: 'Cedar Hill',
    avatar: marcusAvatarImg,
  },
  {
    quote:
      'Boxwoods sheared razor-sharp and every fallen leaf cleared out in a single morning.',
    author: 'Nadia Benali',
    meta: 'Westbrook',
    avatar: nadiaAvatarImg,
  },
];

const CREW_MODES: Record<
  CrewModeId,
  {
    name: string;
    dot: string;
    img: string;
    alt: string;
    detail: string;
    basePrice: number;
  }
> = {
  lawn: {
    name: 'Lawn & Turf',
    dot: '#48634B',
    img: crewLawnImg,
    alt: 'Two-person landscaping crew mowing lush striped turf and blowing clippings clean',
    detail: 'Precision stripe mowing & edge cleanup',
    basePrice: 120,
  },
  walls: {
    name: 'Stone & Walls',
    dot: '#6A706B',
    img: crewWallImg,
    alt: 'Two-person landscaping crew power-washing a stacked stone wall and trimming ivy',
    detail: 'Retaining wall wash & climbing ivy trim',
    basePrice: 165,
  },
  patio: {
    name: 'Patio & Beds',
    dot: '#9E7B56',
    img: crewPatioImg,
    alt: 'Two-person landscaping crew sweeping flagstone pavers and shaping boxwood hedges',
    detail: 'Flagstone sweep & sculpted hedge care',
    basePrice: 145,
  },
};

function FadeWords({
  text,
  immediate = false,
}: {
  text: string;
  immediate?: boolean;
}) {
  const [immediateVisible, setImmediateVisible] = useState<boolean>(false);

  useEffect(() => {
    if (!immediate) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => setImmediateVisible(true));
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [immediate, text]);

  const words = text.split(' ');
  return (
    <span
      className={`fade-word-group${immediate && immediateVisible ? ' is-visible' : ''}`}
      data-fade-words={immediate ? undefined : 'true'}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`}>
          <span
            className="fade-word"
            style={{ '--word-idx': Math.min(idx, 18) } as CSSProperties}
          >
            {word}
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}

const SHOWCASE_STAGES = [
  {
    src: showcaseLawnImg,
    alt: 'Freshly mowed striped emerald lawn bordered by crisp steel landscape edging',
    title: 'Architectural Turf & Edging',
    sub: 'Precision striped mowing framed by steel borders and clean gravel',
  },
  {
    src: showcaseStoneImg,
    alt: 'Restored stacked basalt stone retaining wall beside a swept limestone courtyard patio',
    title: 'Stone Walls & Flagstone',
    sub: 'Washed basalt masonry paired with spotless limestone pavers',
  },
  {
    src: yardAfterImg,
    alt: 'Full residential garden restored with trimmed boxwood hedges and striped lawn',
    title: 'Full-Yard Restoration',
    sub: 'Leaf clearing, hedge sculpting, and bed mulching in one visit',
  },
  {
    src: showcaseTwilightImg,
    alt: 'Modern cedar home surrounded by manicured hedges and warm walkway lighting at dusk',
    title: 'Ready for Evening Living',
    sub: 'Clean sightlines from morning trim to quiet dusk patios',
  },
];

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>(() => parseRouteFromHash());
  const [crewMode, setCrewMode] = useState<CrewModeId>('lawn');
  const [crewImgs, setCrewImgs] = useState<Record<CrewModeId, string>>({
    lawn: crewLawnImg,
    walls: crewWallImg,
    patio: crewPatioImg,
  });
  const [auraActive, setAuraActive] = useState<boolean>(false);
  const [auraPulseKey, setAuraPulseKey] = useState<number>(0);
  const [serviceChoice, setServiceChoice] = useState<CrewModeId>('lawn');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(100);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [activeReviewIdx, setActiveReviewIdx] = useState<number>(0);
  const [reviewBlur, setReviewBlur] = useState<boolean>(false);
  const [reviewPaused, setReviewPaused] = useState<boolean>(false);
  const [planItems, setPlanItems] = useState<BookingItem[]>([]);
  const [scheduleModalOpen, setScheduleModalOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [checkedOut, setCheckedOut] = useState<boolean>(false);
  const [address, setAddress] = useState<string>('');
  const [preferredDay, setPreferredDay] = useState<string>('Friday Morning');
  const [bookingError, setBookingError] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Scroll-triggered Google Review Prompt (fires only once per visitor)
  const [reviewPromptVisible, setReviewPromptVisible] = useState<boolean>(false);
  const reviewDismissedRef = useRef<boolean>((() => {
    try {
      return window.localStorage.getItem('greenspace_review_prompted') === '1';
    } catch {
      return false;
    }
  })());
  const reviewTimerRef = useRef<number | null>(null);
  const reviewSwapTimerRef = useRef<number | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const houseGridRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const transformRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const compColdRef = useRef<HTMLDivElement | null>(null);
  const compHandleRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<InstanceType<typeof Lenis> | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const checkoutTimerRef = useRef<number | null>(null);
  const crewImgRefs = useRef<Record<CrewModeId, HTMLImageElement | null>>({
    lawn: null,
    walls: null,
    patio: null,
  });
  const crewTrailRefs = useRef<(HTMLImageElement | null)[]>([]);
  const prevCrewRef = useRef<CrewModeId>('lawn');
  const [trailMode, setTrailMode] = useState<CrewModeId>('lawn');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
  }, []);

  // Generate transparent PNG cutouts for 3D crew dioramas so zero dark square outline appears
  useEffect(() => {
    let active = true;
    Promise.all([
      getTransparentCrewImage(crewLawnImg),
      getTransparentCrewImage(crewWallImg),
      getTransparentCrewImage(crewPatioImg),
    ]).then(([lawnCut, wallCut, patioCut]) => {
      if (!active) return;
      setCrewImgs({ lawn: lawnCut, walls: wallCut, patio: patioCut });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseRouteFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Bidirectional scroll-down & scroll-up word fade animation (starts cleanly even on page refresh)
    const fadeNodes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-fade-words="true"]')
    );
    let wordObserver: IntersectionObserver | null = null;
    let wordConnectTimer: number | null = null;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      fadeNodes.forEach((el) => el.classList.add('is-visible'));
    } else {
      fadeNodes.forEach((el) => el.classList.remove('is-visible'));
      wordObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
            } else {
              entry.target.classList.remove('is-visible');
            }
          });
        },
        { threshold: 0.04 }
      );
      wordConnectTimer = window.setTimeout(() => {
        fadeNodes.forEach((el) => wordObserver?.observe(el));
      }, 75);
    }

    if (activePage !== 'home') {
      return () => {
        if (wordConnectTimer !== null) window.clearTimeout(wordConnectTimer);
        wordObserver?.disconnect();
      };
    }

    if (prefersReduced) {
      setSplitPct(50);
    }

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);

      // Force recalculation after layout settles so pins & triggers align perfectly
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
      window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 350);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 14;
      targetRotX = -ny * 10;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (houseGridRef.current) {
          houseGridRef.current.style.transform = `translate(calc(-50% + ${(-curRotY * 0.9).toFixed(1)}px), calc(-50% + ${(curRotX * 0.9).toFixed(1)}px)) translateZ(-60px)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    // Bidirectional blur-to-sharp scroll reveal for editorial sections
    const blurNodes = Array.from(
      document.querySelectorAll<HTMLElement>('[data-blur-reveal="true"]')
    );
    let blurObserver: IntersectionObserver | null = null;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      blurNodes.forEach((el) => el.classList.add('is-revealed'));
    } else {
      blurObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
            } else {
              entry.target.classList.remove('is-revealed');
            }
          });
        },
        { threshold: 0.08 }
      );
      blurNodes.forEach((el) => blurObserver?.observe(el));
    }

    const onScrollReviewCheck = () => {
      if (!reviewDismissedRef.current && showcaseRef.current) {
        const rect = showcaseRef.current.getBoundingClientRect();
        if (rect.bottom < window.innerHeight * 0.45 && reviewTimerRef.current === null) {
          reviewTimerRef.current = window.setTimeout(() => {
            if (!reviewDismissedRef.current) {
              reviewDismissedRef.current = true;
              try {
                window.localStorage.setItem('greenspace_review_prompted', '1');
              } catch {
                // Ignore storage restrictions
              }
              setReviewPromptVisible(true);
            }
          }, 1800);
        }
      }
    };
    window.addEventListener('scroll', onScrollReviewCheck, { passive: true });
    onScrollReviewCheck();

    return () => {
      if (wordConnectTimer !== null) window.clearTimeout(wordConnectTimer);
      wordObserver?.disconnect();
      blurObserver?.disconnect();
      window.removeEventListener('scroll', onScrollReviewCheck);
      if (reviewTimerRef.current !== null) {
        window.clearTimeout(reviewTimerRef.current);
        reviewTimerRef.current = null;
      }
      if (reviewSwapTimerRef.current !== null) {
        window.clearTimeout(reviewSwapTimerRef.current);
        reviewSwapTimerRef.current = null;
      }
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      if (checkoutTimerRef.current !== null) {
        window.clearTimeout(checkoutTimerRef.current);
        checkoutTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      lenisRef.current = null;
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, [activePage]);

  useLayoutEffect(() => {
    if (activePage !== 'home') return;
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    // Desktop (>= 769px): side-by-side layout shows headline + 3D stage together, pin full #hero cleanly
    mm.add('(min-width: 769px)', () => {
      if (!heroRef.current) return;
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: 'top top',
        end: '+=100%',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        onUpdate: (self: { progress: number }) => {
          const p = self.progress;
          const nextCrew: CrewModeId =
            p < 0.34 ? CREW_ORDER[0] : p < 0.67 ? CREW_ORDER[1] : CREW_ORDER[2];
          setCrewMode((prev) => (prev === nextCrew ? prev : nextCrew));
        },
        onLeaveBack: () => setCrewMode(CREW_ORDER[0]),
        onLeave: () => setCrewMode(CREW_ORDER[2]),
      });
    });

    // Mobile (<= 768px): pin full 100svh #hero cleanly within its height
    mm.add('(max-width: 768px)', () => {
      if (!heroRef.current) return;
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: 'top top',
        end: '+=100%',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        onUpdate: (self: { progress: number }) => {
          const p = self.progress;
          const nextCrew: CrewModeId =
            p < 0.34 ? CREW_ORDER[0] : p < 0.67 ? CREW_ORDER[1] : CREW_ORDER[2];
          setCrewMode((prev) => (prev === nextCrew ? prev : nextCrew));
        },
        onLeaveBack: () => setCrewMode(CREW_ORDER[0]),
        onLeave: () => setCrewMode(CREW_ORDER[2]),
      });
    });

    const gsapCtx = gsap.context(() => {
      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=240%',
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.5,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      if (transformRef.current) {
        // Reset to fully-before state whenever user scrolls back up into the section
        gsap.set(transformRef.current, { clearProps: 'all' });

        ScrollTrigger.create({
          trigger: transformRef.current,
          start: 'top top',
          end: '+=150%',
          pin: true,
          anticipatePin: 1,
          scrub: true,
          onUpdate: (self: { progress: number }) => {
            if (!isDraggingRef.current) {
              // progress 0 = handle at right (before fully visible)
              // progress 1 = handle at left (after fully revealed)
              // Handle moves RIGHT to LEFT as scroll progresses
              const pct = 100 - (self.progress * 100); // 100..0
              const cold = compColdRef.current;
              const handle = compHandleRef.current;
              if (cold) {
                // before image (cold) clips from right as handle moves left
                cold.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
                cold.style.transition = 'none';
              }
              if (handle) {
                handle.style.left = `${pct}%`;
                handle.style.transform = 'translateX(-50%)';
                handle.style.transition = 'none';
              }
            }
          },
          onLeave: () => {
            // scrolled past: handle fully left (after fully revealed)
            if (!isDraggingRef.current) updateSplit(0, false);
          },
          onLeaveBack: () => {
            // scrolled back above: reset handle to fully right (before fully visible)
            if (!isDraggingRef.current) updateSplit(100, false);
          },
        });
      }

      if (bentoGridRef.current) {
        gsap.from('.reveal-tile', {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      }
    });

    return () => {
      try {
        mm.revert();
      } catch {
        // Ignore if DOM container already unmounted
      }
      try {
        gsapCtx.revert();
      } catch {
        // Ignore if DOM container already unmounted
      }
    };
  }, [activePage]);

  // GSAP-driven motion blur & echo trail transition as 3D crew cycles
  useEffect(() => {
    const prevMode = prevCrewRef.current;
    if (prevMode === crewMode) return;
    prevCrewRef.current = crewMode;
    setTrailMode(prevMode);

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const incomingEl = crewImgRefs.current[crewMode];
    const outgoingEl = crewImgRefs.current[prevMode];
    const trailEls = crewTrailRefs.current.filter(
      (el): el is HTMLImageElement => el !== null
    );

    const prevIdx = CREW_ORDER.indexOf(prevMode);
    const nextIdx = CREW_ORDER.indexOf(crewMode);
    const dir = nextIdx >= prevIdx ? 1 : -1;

    gsap.killTweensOf([
      ...Object.values(crewImgRefs.current).filter(Boolean),
      ...trailEls,
    ]);

    if (prefersReduced) {
      CREW_ORDER.forEach((key) => {
        const el = crewImgRefs.current[key];
        if (el) {
          gsap.set(el, {
            opacity: key === crewMode ? 1 : 0,
            x: 0,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
          });
        }
      });
      return;
    }

    // Fade any inactive third layer cleanly
    CREW_ORDER.forEach((key) => {
      if (key !== crewMode && key !== prevMode) {
        const el = crewImgRefs.current[key];
        if (el) gsap.set(el, { opacity: 0, filter: 'blur(0px)' });
      }
    });

    if (outgoingEl) {
      gsap.fromTo(
        outgoingEl,
        { opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)' },
        {
          opacity: 0,
          x: -14 * dir,
          y: -12 * dir,
          scale: 0.93,
          filter: 'blur(11px)',
          duration: 0.48,
          ease: 'power2.inOut',
        }
      );
    }

    trailEls.forEach((trailEl, idx) => {
      const lag = idx + 1;
      gsap.fromTo(
        trailEl,
        {
          opacity: idx === 0 ? 0.44 : 0.24,
          x: -6 * lag * dir,
          y: -5 * lag * dir,
          scale: 1 - idx * 0.02,
          filter: `blur(${8 + idx * 8}px)`,
        },
        {
          opacity: 0,
          x: -24 * lag * dir,
          y: -18 * lag * dir,
          scale: 0.91 - idx * 0.02,
          filter: `blur(${16 + idx * 10}px)`,
          duration: 0.56 + idx * 0.14,
          delay: idx * 0.04,
          ease: 'power3.out',
        }
      );
    });

    if (incomingEl) {
      gsap.fromTo(
        incomingEl,
        {
          opacity: 0,
          x: 16 * dir,
          y: 12 * dir,
          scale: 1.05,
          filter: 'blur(9px)',
        },
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.6,
          ease: 'power3.out',
        }
      );
    }
  }, [crewMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (scheduleModalOpen) setScheduleModalOpen(false);
        if (drawerOpen) setDrawerOpen(false);
        if (mobileMenuOpen) setMobileMenuOpen(false);
        if (reviewPromptVisible) {
          reviewDismissedRef.current = true;
          setReviewPromptVisible(false);
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [scheduleModalOpen, drawerOpen, mobileMenuOpen, reviewPromptVisible]);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      gsap.to(frame, {
        clipPath: i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)',
        duration: 0.45,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    if (compColdRef.current) {
      compColdRef.current.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
      compColdRef.current.style.transition = animate ? 'clip-path 380ms var(--ease-out)' : 'none';
    }
    if (compHandleRef.current) {
      compHandleRef.current.style.left = `clamp(2px, ${clamped}%, calc(100% - 2px))`;
      compHandleRef.current.style.transition = animate ? 'left 380ms var(--ease-out)' : 'none';
    }
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleCrewClick = () => {
    setAuraActive((prev) => !prev);
    setAuraPulseKey((k) => k + 1);
  };

  const handleCrewKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCrewClick();
    }
  };

  const cancelPendingCheckout = () => {
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
      setCheckedOut(false);
    }
  };

  const updatePlanVisits = (idx: number, delta: number) => {
    cancelPendingCheckout();
    setPlanItems((prev) => {
      const next = [...prev];
      const updated = next[idx].visits + delta;
      if (updated <= 0) {
        next.splice(idx, 1);
      } else {
        next[idx] = { ...next[idx], visits: updated };
      }
      return next;
    });
  };

  const handleConfirmBooking = () => {
    if (checkedOut) return;
    if (address.trim().length < 5) {
      setBookingError('Please enter your street address for crew dispatch.');
      return;
    }
    setBookingError('');
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
    }
    setCheckedOut(true);
    checkoutTimerRef.current = window.setTimeout(() => {
      checkoutTimerRef.current = null;
      setPlanItems([]);
      setAddress('');
      setCheckedOut(false);
      setDrawerOpen(false);
    }, 1300);
  };

  const dismissReviewPrompt = () => {
    reviewDismissedRef.current = true;
    try {
      window.localStorage.setItem('greenspace_review_prompted', '1');
    } catch {
      // Ignore storage restrictions
    }
    setReviewPromptVisible(false);
  };

  const goToReview = (targetIdx: number) => {
    const wrapped = (targetIdx + TESTIMONIALS.length) % TESTIMONIALS.length;
    setReviewBlur(true);
    if (reviewSwapTimerRef.current !== null) {
      window.clearTimeout(reviewSwapTimerRef.current);
    }
    reviewSwapTimerRef.current = window.setTimeout(() => {
      reviewSwapTimerRef.current = null;
      setActiveReviewIdx(wrapped);
      setReviewBlur(false);
    }, 160);
  };

  useEffect(() => {
    if (reviewPaused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setReviewBlur(true);
      if (reviewSwapTimerRef.current !== null) {
        window.clearTimeout(reviewSwapTimerRef.current);
      }
      reviewSwapTimerRef.current = window.setTimeout(() => {
        reviewSwapTimerRef.current = null;
        setActiveReviewIdx((prev) => (prev + 1) % TESTIMONIALS.length);
        setReviewBlur(false);
      }, 160);
    }, 4200);
    return () => window.clearInterval(id);
  }, [reviewPaused]);

  const cycleReview = (delta: number) => {
    goToReview(activeReviewIdx + delta);
  };

  const openScheduleModal = (preselectService?: CrewServiceId) => {
    if (preselectService) {
      setServiceChoice(preselectService);
    }
    setBookingError('');
    setScheduleModalOpen(true);
  };

  const navigateToPage = (page: PageRoute, sectionId?: string) => {
    setMobileMenuOpen(false);
    setActivePage(page);
    try {
      const targetHash =
        page === 'home' ? (sectionId ? `#${sectionId}` : '#hero') : `#/${page}`;
      window.history.replaceState(null, '', targetHash);
    } catch {
      // Ignore restricted history API
    }

    if (page === 'home') {
      window.setTimeout(() => {
        if (sectionId) {
          const targetEl = document.getElementById(sectionId);
          if (targetEl) {
            if (lenisRef.current) {
              lenisRef.current.scrollTo(targetEl, { duration: 1.1, offset: 0 });
            } else {
              targetEl.scrollIntoView({ behavior: 'smooth' });
            }
          }
        } else {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(0, { duration: 0.8 });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      }, 80);
    } else {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }
  };

  const totalVisits = planItems.reduce((sum, item) => sum + item.visits, 0);
  const totalPrice = planItems.reduce((sum, item) => sum + item.price * item.visits, 0);
  const activeReview = TESTIMONIALS[activeReviewIdx];

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />

      <header className="site-header" id="site-header">
        <div className="container header-inner">
          <a
            href="#hero"
            className="brand-lockup"
            aria-label="Greenspace Homes Home"
            onClick={(e) => {
              e.preventDefault();
              navigateToPage('home');
            }}
          >
            <span className="brand-logo-wrap">
              <img
                src="/assets/aistudio/image_ce5af6ac.png"
                alt="Greenspace Homes Landscaping Services logo"
                referrerPolicy="no-referrer"
                className="brand-logo-img"
                width={34}
                height={34}
              />
            </span>
            <span className="brand-wordmark">Greenspace Homes</span>
          </a>

          <nav className="header-nav" aria-label="Primary">
            <a
              href="#showcase"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home', 'showcase');
              }}
            >
              Showcase
            </a>
            <a
              href="#transform"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home', 'transform');
              }}
            >
              Before & After
            </a>
            <a
              href="#craft"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home', 'craft');
              }}
            >
              Craft
            </a>
            <a
              href="#reviews"
              className="nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home', 'reviews');
              }}
            >
              Reviews
            </a>
            <button type="button" className="btn-lime-header" onClick={() => openScheduleModal()}>
              <span>Book a Visit</span>
              <span className="btn-arrow-badge" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 256 256" fill="none">
                  <line x1="64" y1="192" x2="192" y2="64" stroke="currentColor" strokeWidth="24" strokeLinecap="round" />
                  <polyline points="88 64 192 64 192 168" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </button>
            <button
              type="button"
              className="icon-btn mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <svg width="19" height="19" viewBox="0 0 256 256" fill="none" aria-hidden="true">
                {mobileMenuOpen ? (
                  <>
                    <line x1="200" y1="56" x2="56" y2="200" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
                    <line x1="200" y1="200" x2="56" y2="56" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <line x1="40" y1="80" x2="216" y2="80" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
                    <line x1="40" y1="128" x2="216" y2="128" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
                    <line x1="40" y1="176" x2="216" y2="176" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
                  </>
                )}
              </svg>
            </button>
          </nav>
        </div>
      </header>

      {mobileMenuOpen && (
        <nav className="mobile-nav-drawer" aria-label="Mobile navigation">
          <a
            href="#showcase"
            className="mobile-nav-link"
            onClick={(e) => {
              e.preventDefault();
              navigateToPage('home', 'showcase');
            }}
          >
            Showcase
          </a>
          <a
            href="#transform"
            className="mobile-nav-link"
            onClick={(e) => {
              e.preventDefault();
              navigateToPage('home', 'transform');
            }}
          >
            Before & After
          </a>
          <a
            href="#craft"
            className="mobile-nav-link"
            onClick={(e) => {
              e.preventDefault();
              navigateToPage('home', 'craft');
            }}
          >
            Craft
          </a>
          <a
            href="#reviews"
            className="mobile-nav-link"
            onClick={(e) => {
              e.preventDefault();
              navigateToPage('home', 'reviews');
            }}
          >
            Reviews
          </a>
          <button
            type="button"
            className="mobile-nav-link mobile-nav-action"
            onClick={() => navigateToPage('lawn-turf')}
          >
            Services
          </button>
          <button
            type="button"
            className="mobile-nav-link mobile-nav-action"
            onClick={() => navigateToPage('contact')}
          >
            Contact
          </button>
          <button
            type="button"
            className="mobile-nav-link mobile-nav-action"
            onClick={() => {
              setMobileMenuOpen(false);
              openScheduleModal();
            }}
          >
            Schedule a Visit
          </button>
        </nav>
      )}

      <main>
        {activePage !== 'home' ? (
          <div key={`subpage-${activePage}`} className="subpage-wrapper">
            <SubPageView
              pageId={activePage}
              onNavigate={(page) => navigateToPage(page)}
              onBookService={(service) => openScheduleModal(service)}
            />
          </div>
        ) : (
          <div key="home-view" className="home-view">
        {/* SECTION 1: Pinned Asymmetric Split Hero */}
        <div className="pin-slot">
        <section id="hero" ref={heroRef} className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy">
              <h1 className="hero-title">
                <FadeWords text="Beautify Your Outdoor Living." />
              </h1>

              <div className="hero-actions">
                <button type="button" className="btn btn-lime magnetic-btn" onClick={() => openScheduleModal()}>
                  <span>Book Service</span>
                  <span className="btn-arrow-badge" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 256 256" fill="none">
                      <line x1="64" y1="192" x2="192" y2="64" stroke="currentColor" strokeWidth="24" strokeLinecap="round" />
                      <polyline points="88 64 192 64 192 168" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </button>
                <a href="#showcase" className="btn btn-ghost">
                  Explore
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="64"
                      y1="64"
                      x2="192"
                      y2="192"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="88 192 192 192 192 88"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>

              <div className="hero-craft-strip">
                {CRAFT_PILLARS.slice(0, 4).map((item, idx) => (
                  <span key={item} className="hero-craft-item">
                    {idx > 0 && <span className="hero-craft-sep" aria-hidden="true">·</span>}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="hero-stage-slot">
            <div className="hero-stage" ref={heroStageRef} id="hero-stage">
              <div
                className="hero-house-grid-wrap"
                ref={houseGridRef}
                aria-hidden="true"
              >
                <img
                  src={houseGridImg}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="hero-house-grid-img"
                />
                <div className="hero-blueprint-mesh" />
              </div>

              <div
                className={`crew-tilt-wrap${auraActive ? ' is-aura-on' : ''}`}
                ref={tiltWrapRef}
                id="crew-tilt-wrap"
                role="button"
                tabIndex={0}
                aria-pressed={auraActive}
                aria-label={`${CREW_MODES[crewMode].name} preview. Click to toggle aura glow.`}
                onClick={handleCrewClick}
                onKeyDown={handleCrewKeyDown}
              >
                <div
                  className={`crew-aura${auraActive ? ' is-active' : ''}`}
                  data-mode={crewMode}
                  aria-hidden="true"
                />
                <div
                  key={auraPulseKey}
                  className={`crew-aura-ring${auraPulseKey > 0 ? ' is-pulsing' : ''}`}
                  aria-hidden="true"
                />

                <div className="crew-float-layer">
                  <div className="crew-diorama-shell">
                    {[0, 1].map((trailIdx) => (
                      <img
                        key={`trail-${trailIdx}`}
                        ref={(el: HTMLImageElement | null) => {
                          crewTrailRefs.current[trailIdx] = el;
                        }}
                        src={crewImgs[trailMode]}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="crew-diorama-img crew-trail-img"
                        width={600}
                        height={600}
                      />
                    ))}
                    {CREW_ORDER.map((modeKey) => (
                      <img
                        key={modeKey}
                        ref={(el: HTMLImageElement | null) => {
                          crewImgRefs.current[modeKey] = el;
                        }}
                        src={crewImgs[modeKey]}
                        alt={CREW_MODES[modeKey].alt}
                        referrerPolicy="no-referrer"
                        className={`crew-diorama-img${crewMode === modeKey ? ' is-active' : ''}`}
                        width={600}
                        height={600}
                      />
                    ))}

                    <div className="crew-kinetic-layer" aria-hidden="true">
                      {crewMode === 'lawn' && (
                        <div key="kinetic-lawn" className="crew-kinetic-group">
                          <div className="kinetic-mower-sweep" />
                          <span className="kinetic-particle kinetic-blade b1" />
                          <span className="kinetic-particle kinetic-blade b2" />
                          <span className="kinetic-particle kinetic-blade b3" />
                          <span className="kinetic-particle kinetic-blade b4" />
                          <span className="kinetic-particle kinetic-blade b5" />
                        </div>
                      )}
                      {crewMode === 'walls' && (
                        <div key="kinetic-walls" className="crew-kinetic-group">
                          <span className="kinetic-particle kinetic-mist m1" />
                          <span className="kinetic-particle kinetic-mist m2" />
                          <span className="kinetic-particle kinetic-mist m3" />
                          <span className="kinetic-particle kinetic-mist m4" />
                          <span className="kinetic-particle kinetic-mist m5" />
                          <span className="kinetic-particle kinetic-glint g1" />
                          <span className="kinetic-particle kinetic-glint g2" />
                        </div>
                      )}
                      {crewMode === 'patio' && (
                        <div key="kinetic-patio" className="crew-kinetic-group">
                          <span className="kinetic-particle kinetic-leaf l1" />
                          <span className="kinetic-particle kinetic-leaf l2" />
                          <span className="kinetic-particle kinetic-leaf l3" />
                          <span className="kinetic-particle kinetic-leaf l4" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="crew-shadow" ref={shadowRef} aria-hidden="true" />
            </div>
            </div>
          </div>
        </section>
        </div>

        {/* SECTION 2: Pinned 4-Angle Environmental Showcase */}
        <div className="pin-slot">
        <section id="showcase" ref={showcaseRef} className="showcase-pin">
          <div className="showcase-viewport" id="showcase-viewport">
            <div className="showcase-frames" id="showcase-frames">
              {SHOWCASE_STAGES.map((stage, i) => (
                <figure
                  key={stage.src}
                  ref={(el: HTMLElement | null) => {
                    frameRefs.current[i] = el;
                  }}
                  className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
                  data-index={i}
                >
                  <img
                    src={stage.src}
                    alt={stage.alt}
                    referrerPolicy="no-referrer"
                    className="showcase-img"
                  />
                </figure>
              ))}
            </div>

            <div className="showcase-hud">
              <div
                className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
                id="showcase-caption"
              >
                <h2 className="caption-title" id="caption-title">
                  <FadeWords
                    key={`title-${activeStage}`}
                    text={SHOWCASE_STAGES[activeStage].title}
                    immediate
                  />
                </h2>
              </div>

              <div
                className="showcase-dots"
                role="tablist"
                aria-label="Showcase landscapes"
              >
                {SHOWCASE_STAGES.map((stage, i) => (
                  <button
                    key={stage.title}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === i}
                    className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                    aria-label={`Landscape view ${i + 1}`}
                    onClick={() => selectStage(i)}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
        </div>

        {/* SECTION 3: Scroll-Locked Before & After Yard Transformation */}
        <div className="pin-slot">
        <section id="transform" ref={transformRef} className="thermal-section">
          <div className="container thermal-grid">
            <div
              className="comparison-wrap"
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-hot">
                <img
                  src={yardAfterImg}
                  alt="Manicured residential patio and striped lawn after cleanup"
                  referrerPolicy="no-referrer"
                  className="comparison-img"
                />
              </div>

              <div
                className="comparison-layer comparison-cold"
                id="comparison-cold"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 380ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src={yardBeforeImg}
                  alt="Untended residential patio and overgrown lawn before cleanup"
                  referrerPolicy="no-referrer"
                  className="comparison-img"
                />
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 1 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare before and after yard cleanup"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(2px, ${splitPct}%, calc(100% - 2px))`,
                  transition: splitAnimate
                    ? 'left 380ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
              </div>
            </div>

            <div className="thermal-copy">
              <h2 className="section-title">
                <FadeWords text="Before overgrown. After spotless." />
              </h2>

              <div className="thermal-metrics">
                <div className="metric-item">
                  <AnimatedNumber
                    target={3.5}
                    decimals={1}
                    suffix=" hr"
                    duration={1250}
                    className="metric-value"
                  />
                  <span className="metric-label">Average full cleanup</span>
                </div>
                <div className="metric-item">
                  <AnimatedNumber
                    target={100}
                    decimals={0}
                    suffix="%"
                    duration={1350}
                    className="metric-value"
                  />
                  <span className="metric-label">Green waste hauled</span>
                </div>
              </div>
            </div>
          </div>
        </section>
        </div>

        {/* SECTION 4: Asymmetric 3-Tile Landscape Craft Bento */}
        <section id="craft" className="bento-section">
          <div className="container">
            <div className="section-header-stack">
              <h2 className="section-title">
                <FadeWords text="Built for outdoor living." />
              </h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile">
                <img
                  src={bentoHedgesImg}
                  alt="Cleanly sheared boxwood hedges beside dark mulch and steel lawn edging"
                  referrerPolicy="no-referrer"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">
                    <FadeWords text="Boxwood & Bed Edging" />
                  </h3>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile">
                <img
                  src={showcaseStoneImg}
                  alt="Pressure-washed basalt stone retaining wall and swept limestone patio"
                  referrerPolicy="no-referrer"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">
                    <FadeWords text="Masonry & Stone Wash" />
                  </h3>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile">
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <h3 className="bento-title">
                    <FadeWords text="3D Property Model" />
                  </h3>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 4B: Compact Auto-Cycling Client Testimonials */}
        <section id="reviews" className="proof-section">
          <div className="container">
            <div className="proof-compact-grid" data-blur-reveal="true">
              <div className="proof-left-col">
                <h2 className="proof-statement">
                  <FadeWords text="Most yards aren't neglected — they're waiting for sharp edges." />
                </h2>

                <div className="proof-rating-row">
                  <div className="proof-stars" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <svg key={star} width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                      </svg>
                    ))}
                  </div>
                  <span className="proof-rating-text">
                    <AnimatedNumber target={4.9} decimals={1} duration={1150} className="proof-rating-num" /> / 5 ·{' '}
                    <AnimatedNumber target={380} decimals={0} suffix="+" duration={1300} className="proof-rating-num" /> homeowners
                  </span>
                </div>

                <div className="proof-inline-stats">
                  <div className="proof-stat">
                    <AnimatedNumber
                      target={36}
                      decimals={0}
                      suffix="+"
                      duration={1250}
                      className="proof-stat-val"
                    />
                    <span className="proof-stat-key">Seasons served</span>
                  </div>
                  <div className="proof-stat-divider" aria-hidden="true" />
                  <div className="proof-stat">
                    <AnimatedNumber
                      target={1.4}
                      decimals={1}
                      suffix="k"
                      duration={1300}
                      className="proof-stat-val"
                    />
                    <span className="proof-stat-key">Yards restored</span>
                  </div>
                </div>
              </div>

              <article
                className="proof-quote-card"
                onMouseEnter={() => setReviewPaused(true)}
                onMouseLeave={() => setReviewPaused(false)}
                onFocusCapture={() => setReviewPaused(true)}
                onBlurCapture={() => setReviewPaused(false)}
              >
                <div className="proof-quote-top">
                  <div className={`proof-avatar-row${reviewBlur ? ' is-swapping' : ''}`}>
                    <img
                      src={activeReview.avatar}
                      alt={`${activeReview.author}, happy homeowner`}
                      referrerPolicy="no-referrer"
                      className="proof-avatar-img"
                      width={52}
                      height={52}
                    />
                    <div className="proof-author-block">
                      <span className="proof-author-name">{activeReview.author}</span>
                      <span className="proof-author-meta">{activeReview.meta}</span>
                    </div>
                  </div>

                  <div className="proof-quote-nav">
                    <button
                      type="button"
                      className="proof-nav-btn"
                      aria-label="Previous client review"
                      onClick={() => cycleReview(-1)}
                    >
                      <svg width="14" height="14" viewBox="0 0 256 256" fill="none" aria-hidden="true">
                        <line x1="216" y1="128" x2="40" y2="128" stroke="currentColor" strokeWidth="22" strokeLinecap="round" />
                        <polyline points="112 56 40 128 112 200" stroke="currentColor" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="proof-nav-btn"
                      aria-label="Next client review"
                      onClick={() => cycleReview(1)}
                    >
                      <svg width="14" height="14" viewBox="0 0 256 256" fill="none" aria-hidden="true">
                        <line x1="40" y1="128" x2="216" y2="128" stroke="currentColor" strokeWidth="22" strokeLinecap="round" />
                        <polyline points="144 56 216 128 144 200" stroke="currentColor" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>

                <blockquote className={`proof-quote-body${reviewBlur ? ' is-swapping' : ''}`}>
                  “{activeReview.quote}”
                </blockquote>

                <div className="proof-quote-footer">
                  <div className="proof-progress-bars" role="tablist" aria-label="Client testimonials">
                    {TESTIMONIALS.map((item, idx) => (
                      <button
                        key={item.author}
                        type="button"
                        role="tab"
                        aria-selected={activeReviewIdx === idx}
                        aria-label={`Read review from ${item.author}`}
                        className={`proof-progress-bar${activeReviewIdx === idx ? ' is-active' : ''}`}
                        onClick={() => goToReview(idx)}
                      />
                    ))}
                  </div>
                  <span className="proof-quote-count">
                    0{activeReviewIdx + 1} / 0{TESTIMONIALS.length}
                  </span>
                </div>
              </article>
            </div>

            <div className="proof-pillars-strip" data-blur-reveal="true">
              {CRAFT_PILLARS.map((item, idx) => (
                <span key={item} className="proof-pillar-item">
                  {idx > 0 && <span className="proof-pillar-dot" aria-hidden="true">·</span>}
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 4C: Dark-Themed FAQ Accordion */}
        <FaqAccordion />

        {/* SECTION 5: Seasonal Booking Trigger */}
        <section id="order" className="order-section">
          <div className="container">
            <div className="schedule-cta-panel">
              <div className="schedule-cta-copy">
                <h2 className="section-title">
                  <FadeWords text="Schedule a Visit for This Season." />
                </h2>
              </div>

              <div className="schedule-cta-actions">
                <button
                  type="button"
                  className="btn btn-lime magnetic-btn"
                  onClick={() => openScheduleModal()}
                >
                  <span>Schedule a Visit</span>
                  <span className="btn-arrow-badge" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 256 256" fill="none">
                      <line x1="64" y1="192" x2="192" y2="64" stroke="currentColor" strokeWidth="24" strokeLinecap="round" />
                      <polyline points="88 64 192 64 192 168" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-columns">
          <div className="footer-col-brand">
            <a
              href="#hero"
              className="brand-lockup"
              aria-label="Greenspace Homes Home"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home');
              }}
            >
              <span className="brand-logo-wrap">
                <img
                  src="/assets/aistudio/image_ce5af6ac.png"
                  alt="Greenspace Homes Landscaping Services logo"
                  referrerPolicy="no-referrer"
                  className="brand-logo-img"
                  width={34}
                  height={34}
                />
              </span>
              <span className="brand-wordmark">Greenspace Homes</span>
            </a>
            <p className="footer-brand-desc">
              Seasonal lawn care, stone wall restoration, and outdoor cleanup built to keep every edge sharp.
            </p>
          </div>

          <div className="footer-col">
            <span className="footer-col-title">Services</span>
            <button type="button" className="footer-link footer-link-btn" onClick={() => navigateToPage('lawn-turf')}>Lawn &amp; Turf</button>
            <button type="button" className="footer-link footer-link-btn" onClick={() => navigateToPage('stone-walls')}>Stone &amp; Walls</button>
            <button type="button" className="footer-link footer-link-btn" onClick={() => navigateToPage('patio-beds')}>Patio &amp; Beds</button>
            <button type="button" className="footer-link footer-link-btn" onClick={() => navigateToPage('seasonal-cleanups')}>Seasonal Cleanups</button>
          </div>

          <div className="footer-col">
            <span className="footer-col-title">Explore</span>
            <a
              href="#showcase"
              className="footer-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home', 'showcase');
              }}
            >
              Showcase
            </a>
            <a
              href="#transform"
              className="footer-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home', 'transform');
              }}
            >
              Before &amp; After
            </a>
            <a
              href="#craft"
              className="footer-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home', 'craft');
              }}
            >
              Craft
            </a>
            <a
              href="#reviews"
              className="footer-link"
              onClick={(e) => {
                e.preventDefault();
                navigateToPage('home', 'reviews');
              }}
            >
              Reviews
            </a>
          </div>

          <div className="footer-col">
            <span className="footer-col-title">Company</span>
            <button type="button" className="footer-link footer-link-btn" onClick={() => navigateToPage('about')}>About Us</button>
            <button type="button" className="footer-link footer-link-btn" onClick={() => navigateToPage('guarantee')}>Seasonal Guarantee</button>
            <button type="button" className="footer-link footer-link-btn" onClick={() => navigateToPage('contact')}>Contact Us</button>
            <button type="button" className="footer-link footer-link-btn" onClick={() => openScheduleModal()}>Book a Visit</button>
            <span className="footer-meta-text">© 2026 Greenspace Homes</span>
          </div>
        </div>

        <GrassFooter />
      </footer>

      {/* Slide-Over Service Booking Drawer */}
      <div
        className="drawer-backdrop"
        id="drawer-backdrop"
        hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />
      <aside
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        hidden={!drawerOpen}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            Service Plan
          </h2>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close service plan"
            onClick={() => setDrawerOpen(false)}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <line
                x1="200"
                y1="56"
                x2="56"
                y2="200"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <line
                x1="200"
                y1="200"
                x2="56"
                y2="56"
                stroke="currentColor"
                strokeWidth="20"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="drawer-body" id="drawer-body">
          <div className="drawer-empty" id="drawer-empty" hidden={planItems.length > 0}>
            <p>Your service plan is empty.</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              id="drawer-empty-cta"
              onClick={() => {
                setDrawerOpen(false);
                openScheduleModal();
              }}
            >
              Choose Service
            </button>
          </div>

          <div className="drawer-items" id="drawer-items" hidden={planItems.length === 0}>
            {planItems.map((item, idx) => (
              <div key={`${item.service}-${item.yardSize}-${item.season}`} className="bag-item">
                <img
                  src={CREW_MODES[item.service].img}
                  alt={CREW_MODES[item.service].name}
                  referrerPolicy="no-referrer"
                  className="bag-item-thumb"
                />
                <div className="bag-item-info">
                  <div className="bag-item-name">{CREW_MODES[item.service].name}</div>
                  <div className="bag-item-meta">
                    {item.season} · {item.yardSize} (${item.price} / visit)
                  </div>
                  <div className="bag-qty-row">
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Decrease visits"
                      onClick={() => updatePlanVisits(idx, -1)}
                    >
                      -
                    </button>
                    <span className="bag-qty">
                      {item.visits} {item.visits === 1 ? 'visit' : 'visits'}
                    </span>
                    <button
                      type="button"
                      className="qty-btn"
                      aria-label="Increase visits"
                      onClick={() => updatePlanVisits(idx, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="booking-fields">
              <div className="booking-field">
                <label className="booking-label" htmlFor="booking-address">
                  Property Address
                </label>
                <input
                  id="booking-address"
                  type="text"
                  className="booking-input"
                  placeholder="742 Evergreen Terrace"
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (bookingError) setBookingError('');
                  }}
                />
              </div>

              <div className="booking-field">
                <label className="booking-label" htmlFor="booking-day">
                  Preferred Window
                </label>
                <select
                  id="booking-day"
                  className="booking-input"
                  value={preferredDay}
                  onChange={(e) => setPreferredDay(e.target.value)}
                >
                  <option value="Wednesday Morning">Wednesday Morning (8am – 12pm)</option>
                  <option value="Thursday Afternoon">Thursday Afternoon (1pm – 5pm)</option>
                  <option value="Friday Morning">Friday Morning (8am – 12pm)</option>
                  <option value="Saturday Morning">Saturday Morning (9am – 1pm)</option>
                </select>
              </div>

              {bookingError && <p className="booking-error">{bookingError}</p>}
            </div>
          </div>
        </div>

        <div className="drawer-footer" id="drawer-footer" hidden={planItems.length === 0}>
          <div className="drawer-total-row">
            <span>Estimated Total</span>
            <span className="drawer-total" id="drawer-total">
              ${totalPrice}
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-full"
            id="checkout-btn"
            disabled={checkedOut}
            onClick={handleConfirmBooking}
          >
            {checkedOut ? 'Booking Confirmed' : 'Confirm Booking'}
          </button>
        </div>
      </aside>

      {/* 3-Step Onboarding Schedule a Visit Modal with WhatsApp Dispatch */}
      <ScheduleOnboardingModal
        open={scheduleModalOpen}
        preselectService={serviceChoice}
        crewImages={{
          lawn: crewLawnImg,
          walls: crewWallImg,
          patio: crewPatioImg,
        }}
        onClose={() => setScheduleModalOpen(false)}
      />

      {/* Moving Floating AI Drop Bubble */}
      <FloatingChatBubble
        hidden={scheduleModalOpen || drawerOpen || reviewPromptVisible}
        onOpenBooking={() => setScheduleModalOpen(true)}
      />

      {/* Scroll-Triggered Blurred Review Modal (Yes / No) */}
      {reviewPromptVisible && (
        <div
          className="review-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
        >
          <div className="review-modal-dismiss" onClick={dismissReviewPrompt} />
          <div className="review-modal-card">
            <button
              type="button"
              className="icon-btn review-modal-close"
              aria-label="Close review modal"
              onClick={dismissReviewPrompt}
            >
              <svg width="17" height="17" viewBox="0 0 256 256" fill="none" aria-hidden="true">
                <line x1="200" y1="56" x2="56" y2="200" stroke="currentColor" strokeWidth="22" strokeLinecap="round" />
                <line x1="200" y1="200" x2="56" y2="56" stroke="currentColor" strokeWidth="22" strokeLinecap="round" />
              </svg>
            </button>

            <div className="proof-stars review-modal-stars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((star) => (
                <svg key={star} width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
                </svg>
              ))}
            </div>

            <h3 id="review-modal-title" className="review-modal-title">
              Would you like to leave a review?
            </h3>

            <div className="review-modal-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={dismissReviewPrompt}
              >
                No
              </button>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Greenspace+homes+landscaping+services+Old+Kira+Rd+Kampala"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-lime"
                onClick={dismissReviewPrompt}
              >
                <span>Yes</span>
                <span className="btn-arrow-badge" aria-hidden="true">
                  <svg width="13" height="13" viewBox="0 0 256 256" fill="none">
                    <line x1="64" y1="192" x2="192" y2="64" stroke="currentColor" strokeWidth="24" strokeLinecap="round" />
                    <polyline points="88 64 192 64 192 168" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
