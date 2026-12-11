import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  AnimationPlaybackControls,
  animate,
  motion,
  useMotionValue,
} from 'motion/react';
import { X } from 'lucide-react';
import { formatBDT } from '../data/initialData';
import { Product } from '../types';

interface PikachuMascotProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
}

type PetState =
  | 'walk'
  | 'run'
  | 'sit'
  | 'tease'
  | 'headpat'
  | 'poke'
  | 'pokeball'
  | 'drag'
  | 'yawn'
  | 'sleep';

const BASE_URL = import.meta.env.BASE_URL || '/';
const spriteUrl = (file: string) => `${BASE_URL}assets/aistudio/${file}`;

const SHIME = {
  s1: spriteUrl('shime1_5f80fa98.png'),
  s2: spriteUrl('shime2_5402e0f3.png'),
  s3: spriteUrl('shime3_95db65cd.png'),
  s4: spriteUrl('shime4_000d7436.png'),
  s5: spriteUrl('shime5_401d5447.png'),
  s6: spriteUrl('shime6_b33fc014.png'),
  s7: spriteUrl('shime7_d65bb898.png'),
  s8: spriteUrl('shime8_ae6e30a4.png'),
  s9: spriteUrl('shime9_1d697ee6.png'),
  s10: spriteUrl('shime10_5a2a60b9.png'),
  s11: spriteUrl('shime11_6521bb04.png'),
  s12: spriteUrl('shime12_8d696a1e.png'),
  s13: spriteUrl('shime13_1e9adaaf.png'),
  s14: spriteUrl('shime14_84204dac.png'),
  s15: spriteUrl('shime15_6521bb04.png'),
  s16: spriteUrl('shime16_a83f4ee3.png'),
  s17: spriteUrl('shime17_fa7125f1.png'),
  s18: spriteUrl('shime18_8502eed8.png'),
  s19: spriteUrl('shime19_2ac89aed.png'),
  s20: spriteUrl('shime20_b7099778.png'),
  s21: spriteUrl('shime21_456f050d.png'),
  s22: spriteUrl('shime22_3b1b6ad2.png'),
  s23: spriteUrl('shime23_799aab1a.png'),
  s24: spriteUrl('shime24_b89a9073.png'),
  s25: spriteUrl('shime25_b2fe457c.png'),
  s26: spriteUrl('shime26_6521bb04.png'),
  s27: spriteUrl('shime27_a83f4ee3.png'),
  s28: spriteUrl('shime28_9c475491.png'),
  s29: spriteUrl('shime29_fa7125f1.png'),
  s30: spriteUrl('shime30_39868652.png'),
  s31: spriteUrl('shime31_e8b89f64.png'),
  s32: spriteUrl('shime32_c8879f6c.png'),
  s33: spriteUrl('shime33_2e3a69b7.png'),
  s34: spriteUrl('shime34_6ae93693.png'),
  s35: spriteUrl('shime35_bda19c03.png'),
  s36: spriteUrl('shime36_efa61fe0.png'),
  s37: spriteUrl('shime37_5f80fa98.png'),
  s38: spriteUrl('shime38_6ace5140.png'),
  s39: spriteUrl('shime39_9c280eb5.png'),
  s40: spriteUrl('shime40_9fbdb35a.png'),
  s41: spriteUrl('shime41_4102226d.png'),
  s42: spriteUrl('shime42_5f80fa98.png'),
  s43: spriteUrl('shime43_14084fad.png'),
  s44: spriteUrl('shime44_fce8f909.png'),
  s45: spriteUrl('shime45_ae81417b.png'),
  s46: spriteUrl('shime46_5866a27a.png'),
} as const;

type SequenceKey = PetState | 'drop';

const SPRITE_SEQUENCES: Record<SequenceKey, { frames: string[]; intervalMs: number }> = {
  walk: {
    frames: [SHIME.s1, SHIME.s2, SHIME.s5, SHIME.s3],
    intervalMs: 145,
  },
  run: {
    frames: [SHIME.s2, SHIME.s6, SHIME.s22, SHIME.s10, SHIME.s3],
    intervalMs: 105,
  },
  drop: {
    frames: [SHIME.s4, SHIME.s18, SHIME.s18, SHIME.s4],
    intervalMs: 260,
  },
  sit: {
    frames: [
      SHIME.s11,
      SHIME.s15,
      SHIME.s26,
      SHIME.s7,
      SHIME.s30,
      SHIME.s9,
      SHIME.s11,
      SHIME.s31,
      SHIME.s32,
      SHIME.s33,
      SHIME.s37,
      SHIME.s42,
      SHIME.s16,
      SHIME.s27,
      SHIME.s28,
      SHIME.s29,
      SHIME.s17,
    ],
    intervalMs: 420,
  },
  tease: {
    frames: [SHIME.s34, SHIME.s35, SHIME.s36, SHIME.s8],
    intervalMs: 220,
  },
  headpat: {
    frames: [SHIME.s31, SHIME.s32, SHIME.s33, SHIME.s33, SHIME.s29, SHIME.s33],
    intervalMs: 230,
  },
  poke: {
    frames: [SHIME.s43, SHIME.s44, SHIME.s45, SHIME.s46, SHIME.s45, SHIME.s46],
    intervalMs: 115,
  },
  pokeball: {
    frames: [SHIME.s38, SHIME.s39, SHIME.s40, SHIME.s41],
    intervalMs: 135,
  },
  drag: {
    frames: [SHIME.s18, SHIME.s4, SHIME.s12, SHIME.s13, SHIME.s14, SHIME.s10],
    intervalMs: 170,
  },
  yawn: {
    frames: [SHIME.s19],
    intervalMs: 500,
  },
  sleep: {
    frames: [SHIME.s20, SHIME.s21],
    intervalMs: 650,
  },
};

const TEASE_LINES = [
  'Pika-Pika! এই ডিলটা দেখো! ⚡',
  'Pikaaa! দারুণ অফার চলছে! ✨',
  'Order Now তে ক্লিক করবে? ⚡👀',
  'Pika-pi! সেরা দাম এখানে! 💛',
];

const POKE_LINES = [
  'Pika-CHUUU!! ⚡ Don’t poke!',
  'Pikaaa?! চার্জ দিচ্ছি কিন্তু! ⚡',
  'Pika-pi! থামো, সুড়সুড়ি লাগে!',
  'Zap! ⚡ Catch me if you can!',
];

function PokeballIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
      <path d="M1.8 12 A10.2 10.2 0 0 1 22.2 12 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="1.4" />
      <line x1="1.5" y1="12" x2="22.5" y2="12" stroke="#1E293B" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="3.4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="1.4" fill="#E2E8F0" />
    </svg>
  );
}

export function PikachuMascot({ products, onInspectProduct }: PikachuMascotProps) {
  const [minimized, setMinimized] = useState(false);
  const [hasVisibleOrderBox, setHasVisibleOrderBox] = useState(false);
  const [bubbleOnLeft, setBubbleOnLeft] = useState(false);
  // Shimeji sprites naturally face LEFT; mirror horizontally when walking RIGHT
  const [facingRight, setFacingRight] = useState(false);
  const [state, setState] = useState<PetState>('sit');
  const [isDropping, setIsDropping] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);
  const [targetProductId, setTargetProductId] = useState<string | null>(null);
  const [speech, setSpeech] = useState<string>('Pika-Pika! এই ডিলটা দেখো! ⚡');
  const [isDragging, setIsDragging] = useState(false);

  const mvX = useMotionValue(24);
  const mvY = useMotionValue(240);

  const posRef = useRef({ x: 24, y: 240 });
  const bubbleOnLeftRef = useRef(false);
  const stateRef = useRef<PetState>('sit');
  const targetProductIdRef = useRef<string | null>(null);
  const hasVisibleOrderBoxRef = useRef(false);

  const xAnimRef = useRef<AnimationPlaybackControls | null>(null);
  const yAnimRef = useRef<AnimationPlaybackControls | null>(null);
  const isDroppingRef = useRef(false);
  const dropTimerRef = useRef<number | null>(null);
  const dropRafRef = useRef<number | null>(null);
  const dropPhysicsRef = useRef<{
    active: boolean;
    cardId: string;
    x: number;
    y: number;
    startTime: number;
    lastTime: number;
    afterLandMode: 'sit' | 'walk' | 'run';
    customSpeech?: string;
  } | null>(null);
  const lastScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const switchCooldownUntilRef = useRef(0);

  const moveTimerRef = useRef<number | null>(null);
  const strollTimerRef = useRef<number | null>(null);
  const headpatTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const yawnTimerRef = useRef<number | null>(null);
  const pokeTimerRef = useRef<number | null>(null);
  const pokeballTimerRef = useRef<number | null>(null);

  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  // Preload all unique Pikachu PNG frames once on mount for 0ms flicker-free playback
  useEffect(() => {
    const urls = Array.from(new Set(Object.values(SHIME)));
    urls.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    targetProductIdRef.current = targetProductId;
  }, [targetProductId]);

  useEffect(() => {
    hasVisibleOrderBoxRef.current = hasVisibleOrderBox;
  }, [hasVisibleOrderBox]);

  useEffect(() => {
    const unsubX = mvX.on('change', (x) => {
      posRef.current.x = x;
      const shouldBeLeft = x >= 175;
      if (shouldBeLeft !== bubbleOnLeftRef.current) {
        bubbleOnLeftRef.current = shouldBeLeft;
        setBubbleOnLeft(shouldBeLeft);
      }
    });
    const unsubY = mvY.on('change', (y) => {
      posRef.current.y = y;
    });
    return () => {
      unsubX();
      unsubY();
    };
  }, [mvX, mvY]);

  // Sprite Frame Ticker
  const activeSequenceKey: SequenceKey = isDropping ? 'drop' : state;
  const activeSequence = SPRITE_SEQUENCES[activeSequenceKey];

  useEffect(() => {
    setFrameIdx(0);
    if (activeSequence.frames.length <= 1) return;
    const id = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % activeSequence.frames.length);
    }, activeSequence.intervalMs);
    return () => window.clearInterval(id);
  }, [activeSequenceKey, activeSequence.frames.length, activeSequence.intervalMs]);

  const currentSpriteSrc = useMemo(() => {
    const frames = activeSequence.frames;
    return frames[frameIdx % frames.length] ?? SHIME.s11;
  }, [activeSequence.frames, frameIdx]);

  const stopMotionAnims = useCallback(() => {
    if (xAnimRef.current) {
      xAnimRef.current.stop();
      xAnimRef.current = null;
    }
    if (yAnimRef.current) {
      yAnimRef.current.stop();
      yAnimRef.current = null;
    }
    if (dropTimerRef.current) {
      window.clearTimeout(dropTimerRef.current);
      dropTimerRef.current = null;
    }
    if (dropRafRef.current) {
      window.cancelAnimationFrame(dropRafRef.current);
      dropRafRef.current = null;
    }
    if (dropPhysicsRef.current) {
      dropPhysicsRef.current.active = false;
      dropPhysicsRef.current = null;
    }
    isDroppingRef.current = false;
    setIsDropping(false);
  }, []);

  const snapTo = useCallback(
    (x: number, y: number) => {
      stopMotionAnims();
      const rx = Math.round(x);
      const ry = Math.round(y);
      mvX.set(rx);
      mvY.set(ry);
      posRef.current = { x: rx, y: ry };
      const shouldBeLeft = rx >= 175;
      if (shouldBeLeft !== bubbleOnLeftRef.current) {
        bubbleOnLeftRef.current = shouldBeLeft;
        setBubbleOnLeft(shouldBeLeft);
      }
    },
    [mvX, mvY, stopMotionAnims]
  );

  const tweenX = useCallback(
    (
      targetX: number,
      duration: number,
      ease: 'linear' | [number, number, number, number] = [0.22, 1, 0.36, 1]
    ) => {
      if (xAnimRef.current) xAnimRef.current.stop();
      xAnimRef.current = animate(mvX, Math.round(targetX), { duration, ease });
    },
    [mvX]
  );

  const tweenY = useCallback(
    (
      targetY: number,
      duration: number,
      ease: 'linear' | [number, number, number, number] = [0.22, 1, 0.36, 1]
    ) => {
      if (yAnimRef.current) yAnimRef.current.stop();
      yAnimRef.current = animate(mvY, Math.round(targetY), { duration, ease });
    },
    [mvY]
  );

  const clearMoveTimers = useCallback(() => {
    if (moveTimerRef.current) {
      window.clearTimeout(moveTimerRef.current);
      moveTimerRef.current = null;
    }
    if (strollTimerRef.current) {
      window.clearTimeout(strollTimerRef.current);
      strollTimerRef.current = null;
    }
    if (pokeTimerRef.current) {
      window.clearTimeout(pokeTimerRef.current);
      pokeTimerRef.current = null;
    }
    if (pokeballTimerRef.current) {
      window.clearTimeout(pokeballTimerRef.current);
      pokeballTimerRef.current = null;
    }
  }, []);

  // Native 128x128 desktop / 96x96 mobile for razor-sharp outline clarity (no downscale blur!)
  const getMascotDimensions = () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const size = isMobile ? 96 : 128;
    return {
      isMobile,
      mascotW: size,
      mascotH: size,
    };
  };

  // Anchor flush onto top edge of [data-order-now-btn] (unclamped Y so Pikachu rides 1:1 on scroll!)
  const getOrderBtnAnchors = useCallback((cardEl: HTMLElement) => {
    const vw = window.innerWidth;
    const { isMobile, mascotW, mascotH } = getMascotDimensions();
    const prodId = cardEl.dataset.productCard;
    const btnEl = prodId
      ? cardEl.querySelector<HTMLElement>(`[data-order-now-btn="${prodId}"]`)
      : null;

    const btnRect = (btnEl ?? cardEl).getBoundingClientRect();

    const seatX = Math.min(
      Math.max(8, btnRect.right - mascotW + (isMobile ? 4 : 0)),
      vw - mascotW - 8
    );

    const walkStartX = Math.min(
      Math.max(8, btnRect.left + 4),
      seatX - 24
    );

    // Shimeji sprites fill ~94-97% vertically to bottom paws
    const anchorY = btnRect.top - mascotH * 0.94;

    return { seatX, walkStartX, seatY: anchorY, walkY: anchorY, btnRect };
  }, []);

  const getVisibleOrderCards = useCallback(() => {
    const vh = window.innerHeight;
    const isMobile = window.innerWidth < 640;
    const topMin = isMobile ? 102 : 148;
    const bottomMax = vh - (isMobile ? 76 : 24);
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>('[data-product-card]')
    );

    return cards.filter((el) => {
      const pid = el.dataset.productCard;
      const btn = pid
        ? el.querySelector<HTMLElement>(`[data-order-now-btn="${pid}"]`)
        : null;
      if (!btn) return false;
      const r = btn.getBoundingClientRect();
      return r.top >= topMin && r.bottom <= bottomMax && r.width > 40;
    });
  }, []);

  // Slow Balloon Parachute Float: inflates balloons and floats gently down with horizontal wind sway
  const startBalloonDrop = useCallback(
    (
      cardEl: HTMLElement,
      startX: number,
      startY: number,
      afterLandMode: 'sit' | 'walk' | 'run' = 'sit',
      customSpeech?: string
    ) => {
      const prodId = cardEl.dataset.productCard ?? null;
      if (!prodId) return;

      clearMoveTimers();
      stopMotionAnims();

      setTargetProductId(prodId);
      setHasVisibleOrderBox(true);
      switchCooldownUntilRef.current = performance.now() + 260;

      const matched = products.find((p) => p.id === prodId);
      if (customSpeech) {
        setSpeech(customSpeech);
      } else if (matched?.discountPercent && matched.discountPercent >= 15) {
        setSpeech(`বেলুন নিয়ে আসছি! -${matched.discountPercent}% অফার! 🎈`);
      } else {
        setSpeech('Wheee! বেলুন ফুলিয়ে আস্তে নামছি! 🎈');
      }

      setFacingRight(false);
      setState('sit');
      isDroppingRef.current = true;
      setIsDropping(true);

      const { mascotW } = getMascotDimensions();
      const vw = window.innerWidth;
      const clampedStartX = Math.min(Math.max(8, startX), vw - mascotW - 8);

      mvX.set(Math.round(clampedStartX));
      mvY.set(Math.round(startY));
      posRef.current = { x: Math.round(clampedStartX), y: Math.round(startY) };

      const now = performance.now();
      dropPhysicsRef.current = {
        active: true,
        cardId: prodId,
        x: clampedStartX,
        y: startY,
        startTime: now,
        lastTime: now,
        afterLandMode,
        customSpeech,
      };

      const step = (ts: number) => {
        const phys = dropPhysicsRef.current;
        if (!phys || !phys.active) return;

        const dt = Math.min(0.05, Math.max(0.001, (ts - phys.lastTime) / 1000));
        phys.lastTime = ts;
        const elapsed = (ts - phys.startTime) / 1000;

        const targetEl = document.querySelector<HTMLElement>(
          `[data-product-card="${phys.cardId}"]`
        );
        if (!targetEl) {
          stopMotionAnims();
          return;
        }

        const { seatX, walkStartX, seatY, walkY } = getOrderBtnAnchors(targetEl);
        const destX =
          phys.afterLandMode === 'sit' ? seatX : Math.max(8, walkStartX);
        const destY = phys.afterLandMode === 'sit' ? seatY : walkY;

        // Smooth gentle steering toward Order Now box X
        phys.x += (destX - phys.x) * Math.min(1, dt * 3.8);

        // Slow, graceful parachute descent speed (~95-150 px/s)
        const diffY = destY - phys.y;
        if (diffY > 0) {
          const speed = Math.min(150, Math.max(92, diffY * 0.62));
          phys.y = Math.min(destY, phys.y + speed * dt);
        } else {
          phys.y = Math.max(destY, phys.y - 135 * dt);
        }

        // Soft side-to-side balloon breeze sway (fades out cleanly right as paws touch the box)
        const remainingY = Math.abs(destY - phys.y);
        const swayAmp = Math.min(1, remainingY / 55) * 14;
        const swayX = Math.sin(elapsed * 3.1) * swayAmp;

        const winW = window.innerWidth;
        const { mascotW: curW } = getMascotDimensions();
        const renderX = Math.round(
          Math.min(Math.max(8, phys.x + swayX), winW - curW - 8)
        );
        const renderY = Math.round(phys.y);

        mvX.set(renderX);
        mvY.set(renderY);
        posRef.current = { x: renderX, y: renderY };

        if (Math.abs(destY - phys.y) <= 2 && Math.abs(destX - phys.x) <= 7) {
          phys.active = false;
          dropPhysicsRef.current = null;
          dropRafRef.current = null;
          isDroppingRef.current = false;
          setIsDropping(false);

          mvX.set(Math.round(destX));
          mvY.set(Math.round(destY));
          posRef.current = { x: Math.round(destX), y: Math.round(destY) };

          if (phys.afterLandMode === 'sit') {
            setFacingRight(false);
            setState('sit');
            if (!phys.customSpeech && matched) {
              setSpeech(
                matched.discountPercent && matched.discountPercent >= 15
                  ? `Pika-Pika! -${matched.discountPercent}% দারুণ অফার! ⚡`
                  : `Pika-Pika! এটার দারুণ অফার! ⚡`
              );
            }
          } else {
            // Walk across top of Order Now box after landing
            setFacingRight(true);
            setState('walk');
            tweenX(seatX, 1.15, 'linear');
            mvY.set(Math.round(walkY));

            strollTimerRef.current = window.setTimeout(() => {
              if (stateRef.current !== 'walk') return;
              const settleEl = document.querySelector<HTMLElement>(
                `[data-product-card="${phys.cardId}"]`
              );
              const settled = getOrderBtnAnchors(settleEl ?? targetEl);
              setFacingRight(false);
              tweenX(settled.seatX, 0.22, [0.22, 1, 0.36, 1]);
              tweenY(settled.seatY, 0.24, [0.22, 1, 0.36, 1]);
              const strikeTease = Math.random() < 0.38;
              setState(strikeTease ? 'tease' : 'sit');
              if (strikeTease && !phys.customSpeech) {
                setSpeech(TEASE_LINES[Math.floor(Math.random() * TEASE_LINES.length)]);
              }
            }, 1200);
          }
          return;
        }

        dropRafRef.current = window.requestAnimationFrame(step);
      };

      dropRafRef.current = window.requestAnimationFrame(step);
    },
    [
      clearMoveTimers,
      getOrderBtnAnchors,
      mvX,
      mvY,
      products,
      stopMotionAnims,
      tweenX,
      tweenY,
    ]
  );

  const moveToProductCard = useCallback(
    (
      cardEl: HTMLElement,
      mode: 'walk' | 'run' | 'sit',
      customSpeech?: string,
      fromAbove = false
    ) => {
      const { seatX, walkStartX, seatY, walkY } = getOrderBtnAnchors(cardEl);
      const prodId = cardEl.dataset.productCard ?? null;
      const isSameCard = prodId !== null && prodId === targetProductIdRef.current;

      if (mode === 'sit' && (fromAbove || !hasVisibleOrderBoxRef.current)) {
        const { isMobile, mascotH } = getMascotDimensions();
        const dropStartY = Math.min(
          seatY - Math.round(mascotH * 1.45),
          isMobile ? 46 : 72
        );
        const startX = hasVisibleOrderBoxRef.current
          ? (posRef.current.x + seatX) * 0.5
          : seatX;
        startBalloonDrop(cardEl, startX, dropStartY, 'sit', customSpeech);
        return;
      }

      if ((mode === 'walk' || mode === 'run') && (!isSameCard || !hasVisibleOrderBoxRef.current || fromAbove)) {
        const { isMobile, mascotH } = getMascotDimensions();
        const landX = Math.max(8, walkStartX);
        const dropStartY = Math.min(
          walkY - Math.round(mascotH * 1.2),
          isMobile ? 46 : 72
        );
        const startX = hasVisibleOrderBoxRef.current ? posRef.current.x : landX;
        startBalloonDrop(cardEl, startX, dropStartY, mode, customSpeech);
        return;
      }

      setTargetProductId(prodId);
      setHasVisibleOrderBox(true);
      switchCooldownUntilRef.current = performance.now() + 220;

      const matched = products.find((p) => p.id === prodId);
      if (customSpeech) {
        setSpeech(customSpeech);
      } else if (matched) {
        if (matched.discountPercent && matched.discountPercent >= 15) {
          setSpeech(`Pika-Pika! -${matched.discountPercent}% দারুণ অফার! ⚡`);
        } else {
          setSpeech(`Pika-Pika! এটার দারুণ অফার! ⚡`);
        }
      }

      clearMoveTimers();
      stopMotionAnims();

      if (mode === 'sit') {
        setFacingRight(false);
        setState('sit');
        tweenX(seatX, 0.32, [0.22, 1, 0.36, 1]);
        tweenY(seatY, 0.32, [0.22, 1, 0.36, 1]);
        return;
      }

      // Same card: walk/run straight across top of Order Now box
      const landX = Math.max(8, walkStartX);
      const arrivalDuration = mode === 'run' ? 340 : 480;
      setFacingRight(landX > posRef.current.x);
      tweenX(landX, arrivalDuration / 1000, 'linear');
      tweenY(walkY, 0.2, [0.22, 1, 0.36, 1]);
      setState(mode);

      moveTimerRef.current = window.setTimeout(() => {
        if (stateRef.current !== 'walk' && stateRef.current !== 'run') return;

        const freshEl = prodId
          ? document.querySelector<HTMLElement>(`[data-product-card="${prodId}"]`)
          : cardEl;
        const fresh = getOrderBtnAnchors(freshEl ?? cardEl);

        setFacingRight(true);
        setState('walk');
        tweenX(fresh.seatX, 1.15, 'linear');
        mvY.set(Math.round(fresh.walkY));

        strollTimerRef.current = window.setTimeout(() => {
          if (stateRef.current !== 'walk') return;
          const settleEl = prodId
            ? document.querySelector<HTMLElement>(`[data-product-card="${prodId}"]`)
            : cardEl;
          const settled = getOrderBtnAnchors(settleEl ?? cardEl);

          setFacingRight(false);
          tweenX(settled.seatX, 0.22, [0.22, 1, 0.36, 1]);
          tweenY(settled.seatY, 0.24, [0.22, 1, 0.36, 1]);
          const strikeTease = Math.random() < 0.38;
          setState(strikeTease ? 'tease' : 'sit');
          if (strikeTease && !customSpeech) {
            setSpeech(TEASE_LINES[Math.floor(Math.random() * TEASE_LINES.length)]);
          }
        }, 1200);
      }, arrivalDuration);
    },
    [
      clearMoveTimers,
      getOrderBtnAnchors,
      mvY,
      products,
      startBalloonDrop,
      stopMotionAnims,
      tweenX,
      tweenY,
    ]
  );

  // Walk smoothly left & right ONLY on top of the current Order Now box
  const strollOnCurrentOrderBox = useCallback(() => {
    const prodId = targetProductIdRef.current;
    if (!prodId) return false;
    const cardEl = document.querySelector<HTMLElement>(`[data-product-card="${prodId}"]`);
    if (!cardEl) return false;

    const { seatX, walkStartX, seatY, walkY, btnRect } = getOrderBtnAnchors(cardEl);
    const isMobile = window.innerWidth < 640;
    if (
      btnRect.top < (isMobile ? 54 : 96) ||
      btnRect.bottom > window.innerHeight - (isMobile ? 76 : 24)
    ) {
      return false;
    }

    clearMoveTimers();
    stopMotionAnims();
    // Moving left (seatX -> walkStartX), natural sprite faces left
    setFacingRight(false);
    setState('walk');
    setSpeech('Order Now তে ক্লিক করবে? ⚡👀');
    tweenX(walkStartX, 1.15, 'linear');
    tweenY(walkY, 0.2, [0.22, 1, 0.36, 1]);

    moveTimerRef.current = window.setTimeout(() => {
      if (stateRef.current !== 'walk') return;
      const fresh = getOrderBtnAnchors(cardEl);
      // Moving right (walkStartX -> seatX), mirror horizontally
      setFacingRight(true);
      tweenX(fresh.seatX, 1.15, 'linear');
      mvY.set(fresh.walkY);

      strollTimerRef.current = window.setTimeout(() => {
        if (stateRef.current !== 'walk') return;
        const settled = getOrderBtnAnchors(cardEl);
        setFacingRight(false);
        tweenX(settled.seatX, 0.22, [0.22, 1, 0.36, 1]);
        tweenY(settled.seatY, 0.24, [0.22, 1, 0.36, 1]);
        setState('sit');
        setSpeech('Pika-Pika! এটার দারুণ অফার! ⚡');
      }, 1200);
    }, 1200);

    return true;
  }, [clearMoveTimers, getOrderBtnAnchors, mvY, stopMotionAnims, tweenX, tweenY]);

  const pickNextProductSpot = useCallback(
    (
      mode: 'walk' | 'run' | 'sit' = 'walk',
      options?: { preferBottom?: boolean; fromAbove?: boolean; force?: boolean }
    ) => {
      if (typeof window === 'undefined') return;
      if (
        !options?.force &&
        mode === 'walk' &&
        (isDroppingRef.current ||
          stateRef.current === 'drag' ||
          stateRef.current === 'headpat' ||
          stateRef.current === 'poke' ||
          stateRef.current === 'pokeball' ||
          stateRef.current === 'sleep' ||
          stateRef.current === 'yawn' ||
          stateRef.current === 'walk' ||
          stateRef.current === 'run')
      ) {
        return;
      }

      if (
        !options?.force &&
        mode === 'walk' &&
        targetProductIdRef.current &&
        Math.random() < 0.55
      ) {
        if (strollOnCurrentOrderBox()) return;
      }

      const visibleCards = getVisibleOrderCards();

      if (visibleCards.length > 0) {
        const others = visibleCards.filter(
          (c) => c.dataset.productCard !== targetProductIdRef.current
        );
        let pool = others.length > 0 ? others : visibleCards;

        if (options?.preferBottom && pool.length > 1) {
          const withTop = pool.map((el) => {
            const pid = el.dataset.productCard;
            const btn = pid
              ? el.querySelector<HTMLElement>(`[data-order-now-btn="${pid}"]`)
              : null;
            return { el, top: (btn ?? el).getBoundingClientRect().top };
          });
          const maxTop = Math.max(...withTop.map((item) => item.top));
          pool = withTop
            .filter((item) => item.top >= maxTop - 36)
            .map((item) => item.el);
        }

        const chosen = pool[Math.floor(Math.random() * pool.length)];
        moveToProductCard(chosen, mode, undefined, options?.fromAbove);
      } else {
        clearMoveTimers();
        stopMotionAnims();
        setTargetProductId(null);
        setHasVisibleOrderBox(false);
      }
    },
    [
      clearMoveTimers,
      getVisibleOrderCards,
      moveToProductCard,
      stopMotionAnims,
      strollOnCurrentOrderBox,
    ]
  );

  // Pokéball Best Deal Button: Throws Pokéball animation then dashes to the best discounted product!
  const handleFindBestDeal = (e: React.MouseEvent) => {
    e.stopPropagation();
    const domCardMap = new Map<string, HTMLElement>();
    document.querySelectorAll<HTMLElement>('[data-product-card]').forEach((el) => {
      if (el.dataset.productCard) domCardMap.set(el.dataset.productCard, el);
    });

    const onPageProducts = products.filter((p) => domCardMap.has(p.id));
    const sorted = [...onPageProducts].sort(
      (a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)
    );
    const best = sorted[0];

    clearMoveTimers();
    stopMotionAnims();
    setFacingRight(false);
    setState('pokeball');
    setSpeech('Go Pokéball! Best Deal খুঁজছি! ⚡');

    pokeballTimerRef.current = window.setTimeout(() => {
      if (!best) {
        pickNextProductSpot('run', { force: true });
        return;
      }

      const el = domCardMap.get(best.id);
      if (el) {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const msg = `Pika! সেরা ডিল: -${best.discountPercent ?? 20}% ছাড়! ⚡`;
        if (rect.top < 80 || rect.bottom > vh - 75) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          window.setTimeout(() => {
            moveToProductCard(el, 'run', msg, true);
          }, 420);
        } else {
          moveToProductCard(el, 'run', msg, true);
        }
      }
    }, 520);
  };

  // Initial balloon drop onto Order Now box & periodic Order Now strolls
  useEffect(() => {
    if (minimized) return;

    const initTimer = window.setTimeout(() => {
      pickNextProductSpot('sit', { fromAbove: true, force: true });
    }, 300);

    const roamInterval = window.setInterval(() => {
      if (hasVisibleOrderBoxRef.current) {
        pickNextProductSpot('walk');
      }
    }, 9500);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(roamInterval);
      clearMoveTimers();
      stopMotionAnims();
    };
  }, [minimized, pickNextProductSpot, clearMoveTimers, stopMotionAnims]);

  // Re-anchor cleanly when products/category/filter changes
  useEffect(() => {
    if (minimized) return;
    const syncTimer = window.setTimeout(() => {
      const pid = targetProductIdRef.current;
      const existing = pid
        ? document.querySelector<HTMLElement>(`[data-product-card="${pid}"]`)
        : null;
      if (!existing) {
        pickNextProductSpot('sit', { fromAbove: true, force: true });
      }
    }, 180);
    return () => window.clearTimeout(syncTimer);
  }, [products, minimized, pickNextProductSpot]);

  // Proximity Electric Tease + 10s inactivity Sleep cycle
  useEffect(() => {
    if (minimized) return;

    const resetSleepTimer = () => {
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
      if (yawnTimerRef.current) window.clearTimeout(yawnTimerRef.current);

      if (stateRef.current === 'sleep' || stateRef.current === 'yawn') {
        setFacingRight(false);
        setState('sit');
        setSpeech('Pika! ঘুম ভেঙে গেছে! ⚡✨');
      }

      sleepTimerRef.current = window.setTimeout(() => {
        if (
          !hasVisibleOrderBoxRef.current ||
          stateRef.current === 'drag' ||
          stateRef.current === 'headpat' ||
          stateRef.current === 'poke' ||
          stateRef.current === 'pokeball'
        ) {
          return;
        }
        setFacingRight(false);
        setState('yawn');
        setSpeech('*Pika...* একটু ঘুম পাচ্ছে... 💤');
        yawnTimerRef.current = window.setTimeout(() => {
          if (stateRef.current === 'yawn') {
            setState('sleep');
          }
        }, 1200);
      }, 10000);
    };

    const handlePointer = (clientX: number, clientY: number) => {
      resetSleepTimer();
      if (!hasVisibleOrderBoxRef.current) return;

      const { mascotW, mascotH } = getMascotDimensions();
      const centerX = posRef.current.x + mascotW * 0.5;
      const centerY = posRef.current.y + mascotH * 0.45;
      const dist = Math.hypot(clientX - centerX, clientY - centerY);

      if (dist < 115 && dist > 42 && stateRef.current === 'sit') {
        if (Math.random() < 0.035) {
          setState('tease');
          setSpeech(TEASE_LINES[Math.floor(Math.random() * TEASE_LINES.length)]);
        }
      }
    };

    const onMouseMove = (e: MouseEvent) => handlePointer(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handlePointer(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onActivity = () => resetSleepTimer();

    resetSleepTimer();
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('mousedown', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity, { passive: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('mousedown', onActivity);
      window.removeEventListener('keydown', onActivity);
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
      if (yawnTimerRef.current) window.clearTimeout(yawnTimerRef.current);
    };
  }, [minimized]);

  // 1:1 Scroll-Ride Physics + Balloon Drop onto Newly Arrived Order Now Boxes
  useEffect(() => {
    if (minimized) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY >= lastScrollYRef.current;
      lastScrollYRef.current = currentScrollY;

      if (isDragging || stateRef.current === 'drag') {
        return;
      }

      const vh = window.innerHeight;
      const isMobile = window.innerWidth < 640;
      const topExitThreshold = isMobile ? 40 : 76;
      const bottomExitMargin = isMobile ? 74 : 20;

      if (!targetProductIdRef.current) {
        const visible = getVisibleOrderCards();
        if (visible.length > 0) {
          const chosen = scrollingDown ? visible[0] : visible[visible.length - 1];
          moveToProductCard(chosen, 'sit', undefined, true);
        }
        return;
      }

      const el = document.querySelector<HTMLElement>(
        `[data-product-card="${targetProductIdRef.current}"]`
      );
      if (!el) {
        pickNextProductSpot('sit', {
          preferBottom: scrollingDown,
          fromAbove: true,
          force: true,
        });
        return;
      }

      const { seatX, seatY, walkY, btnRect } = getOrderBtnAnchors(el);

      const exitedTop = btnRect.top < topExitThreshold;
      const exitedBottom = btnRect.bottom > vh - bottomExitMargin;

      if (exitedTop || exitedBottom) {
        if (performance.now() < switchCooldownUntilRef.current) return;

        const visibleCards = getVisibleOrderCards();
        const others = visibleCards.filter(
          (c) => c.dataset.productCard !== targetProductIdRef.current
        );

        if (others.length > 0) {
          let pool = others;
          if (scrollingDown || exitedTop) {
            const withTop = others.map((card) => {
              const pid = card.dataset.productCard;
              const b = pid
                ? card.querySelector<HTMLElement>(`[data-order-now-btn="${pid}"]`)
                : null;
              return { card, top: (b ?? card).getBoundingClientRect().top };
            });
            const maxTop = Math.max(...withTop.map((i) => i.top));
            pool = withTop
              .filter((i) => i.top >= maxTop - 36)
              .map((i) => i.card);
          }

          const nextCard = pool[Math.floor(Math.random() * pool.length)];
          moveToProductCard(
            nextCard,
            'sit',
            'বেলুন নিয়ে নিচের প্রোডাক্টে নামছি! 🎈',
            true
          );
        } else if (visibleCards.length === 0) {
          clearMoveTimers();
          stopMotionAnims();
          setTargetProductId(null);
          setHasVisibleOrderBox(false);
        }
        return;
      }

      // Let active rAF balloon parachute continue floating slowly & chasing target Order Now box!
      if (isDroppingRef.current && dropPhysicsRef.current?.active) {
        return;
      }

      // Locked 1:1 onto his Order Now box during scroll!
      if (stateRef.current === 'walk' || stateRef.current === 'run') {
        if (yAnimRef.current) {
          yAnimRef.current.stop();
          yAnimRef.current = null;
        }
        mvY.set(Math.round(walkY));
      } else {
        snapTo(seatX, seatY);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [
    clearMoveTimers,
    getOrderBtnAnchors,
    getVisibleOrderCards,
    isDragging,
    minimized,
    moveToProductCard,
    mvY,
    pickNextProductSpot,
    snapTo,
    stopMotionAnims,
  ]);

  // Pointer Drag & Drop + Electric Poke handling
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    clearMoveTimers();
    stopMotionAnims();

    dragStartRef.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      origX: posRef.current.x,
      origY: posRef.current.y,
      moved: false,
    };

    const onPointerMove = (moveEvt: PointerEvent) => {
      const start = dragStartRef.current;
      if (!start) return;

      const dx = moveEvt.clientX - start.pointerX;
      const dy = moveEvt.clientY - start.pointerY;

      if (!start.moved && Math.hypot(dx, dy) >= 6) {
        start.moved = true;
        setIsDragging(true);
        setFacingRight(false);
        setState('drag');
        setSpeech('Pikapi?! Put me down! 🎈');
      }

      if (start.moved) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const { mascotW, mascotH } = getMascotDimensions();
        const nextX = Math.min(Math.max(8, start.origX + dx), vw - mascotW - 8);
        const nextY = Math.min(Math.max(12, start.origY + dy), vh - mascotH - 24);
        snapTo(nextX, nextY);
      }
    };

    const onPointerUp = (upEvt: PointerEvent) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      const start = dragStartRef.current;
      dragStartRef.current = null;
      setIsDragging(false);

      if (start?.moved) {

        const visible = getVisibleOrderCards();
        const cards =
          visible.length > 0
            ? visible
            : Array.from(document.querySelectorAll<HTMLElement>('[data-product-card]'));

        // Prefer card underneath pointer horizontally, otherwise nearest visible Order Now box
        let droppedOn: HTMLElement | undefined;
        let bestDist = Infinity;
        cards.forEach((card) => {
          const pid = card.dataset.productCard;
          const btn = pid
            ? card.querySelector<HTMLElement>(`[data-order-now-btn="${pid}"]`)
            : null;
          const r = (btn ?? card).getBoundingClientRect();
          const cardRect = card.getBoundingClientRect();
          const horizMatch =
            upEvt.clientX >= cardRect.left - 16 && upEvt.clientX <= cardRect.right + 16;
          const d =
            Math.hypot(
              upEvt.clientX - (r.left + r.width / 2),
              upEvt.clientY - (r.top + r.height / 2)
            ) * (horizMatch ? 0.55 : 1);
          if (d < bestDist) {
            bestDist = d;
            droppedOn = card;
          }
        });

        if (droppedOn) {
          const prod = products.find(
            (p) => p.id === droppedOn?.dataset.productCard
          );
          const { seatY } = getOrderBtnAnchors(droppedOn);
          const releaseX = posRef.current.x;
          // If released high up, float straight from exact release height; otherwise puff balloons slightly above box
          const releaseY =
            posRef.current.y < seatY - 24
              ? posRef.current.y
              : Math.min(posRef.current.y, seatY - 72);

          startBalloonDrop(
            droppedOn,
            releaseX,
            releaseY,
            'sit',
            prod
              ? `বেলুন নিয়ে নামছি! ${prod.name.split(' ').slice(0, 2).join(' ')} (${formatBDT(prod.price)}) 🎈`
              : 'Wheee! বেলুন নিয়ে নামছি! 🎈'
          );
        } else {
          setTargetProductId(null);
          setHasVisibleOrderBox(false);
        }
        return;
      }

      // Tap / Poke -> Electric Sparks!
      if (stateRef.current === 'sleep' || stateRef.current === 'yawn') {
        setFacingRight(false);
        setState('sit');
        setSpeech('Pika?! মিষ্টি বেরির স্বপ্ন দেখছিলাম! 🫐');
        return;
      }

      setFacingRight(false);
      setState('poke');
      setSpeech(POKE_LINES[Math.floor(Math.random() * POKE_LINES.length)]);
      pokeTimerRef.current = window.setTimeout(() => {
        pickNextProductSpot('run', { force: true });
      }, 920);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Headpat Hover (1.2s over Pikachu's ears/head -> eats Oran berry happily!)
  const handleHeadMouseEnter = () => {
    if (isDragging) return;
    if (headpatTimerRef.current) window.clearTimeout(headpatTimerRef.current);
    headpatTimerRef.current = window.setTimeout(() => {
      if (stateRef.current !== 'drag') {
        clearMoveTimers();
        setFacingRight(false);
        setState('headpat');
        setSpeech('Pika-Pika~!! 🫐💛');
      }
    }, 1200);
  };

  const handleHeadMouseLeave = () => {
    if (headpatTimerRef.current) {
      window.clearTimeout(headpatTimerRef.current);
      headpatTimerRef.current = null;
    }
    if (stateRef.current === 'headpat') {
      setState('sit');
    }
  };

  const targetProduct = targetProductId
    ? products.find((p) => p.id === targetProductId) ?? null
    : null;

  if (minimized) {
    return (
      <motion.button
        type="button"
        onClick={() => setMinimized(false)}
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileTap={{ scale: 0.9 }}
        title="Call Pikachu Pet"
        className="fixed left-3 bottom-24 md:bottom-6 z-40 h-10 px-3.5 rounded-full bg-amber-50/95 backdrop-blur-md border border-amber-300 shadow-lg flex items-center gap-2 text-xs font-bold text-slate-900"
      >
        <PokeballIcon className="w-4 h-4" />
        <span>Pika Pet ⚡</span>
      </motion.button>
    );
  }

  const isWalkingOrRunning = state === 'walk' || state === 'run';
  const showBubbleOnLeft = bubbleOnLeft;

  if (!hasVisibleOrderBox) {
    return null;
  }

  return (
    <motion.div
      aria-live="polite"
      className="fixed top-0 left-0 z-30 pointer-events-none select-none"
      style={{ x: mvX, y: mvY }}
    >
          <div className="relative pointer-events-auto">
            {/* Ambient Electric Sparkles */}
            {!isWalkingOrRunning && state !== 'sleep' && (
              <div className="pointer-events-none">
                <motion.span
                  animate={{ opacity: [0.45, 1, 0.45], scale: [0.85, 1.15, 0.85] }}
                  transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -right-1 top-2 text-amber-500 text-xs font-bold select-none"
                >
                  ⚡
                </motion.span>
                <motion.span
                  animate={{ opacity: [0.35, 0.95, 0.35], y: [0, -4, 0] }}
                  transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                  className="absolute -left-1.5 top-8 text-yellow-500 text-xs font-bold select-none"
                >
                  ✦
                </motion.span>
              </div>
            )}

            {/* Floating Hearts during Headpat */}
            <AnimatePresence>
              {state === 'headpat' && (
                <div className="absolute -top-6 inset-x-0 flex justify-center pointer-events-none">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, y: 6, scale: 0.5 }}
                      animate={{
                        opacity: [0, 1, 0],
                        y: [-2, -20 - i * 4, -32 - i * 4],
                        x: (i - 1) * 14,
                        scale: [0.6, 1.15, 0.85],
                      }}
                      transition={{
                        duration: 1.35,
                        repeat: Infinity,
                        delay: i * 0.3,
                        ease: 'easeOut',
                      }}
                      className="text-rose-500 text-sm font-bold drop-shadow-xs"
                    >
                      ♥
                    </motion.span>
                  ))}
                </div>
              )}
            </AnimatePresence>

            {/* Floating Zzz when Sleeping */}
            <AnimatePresence>
              {state === 'sleep' && (
                <div className="absolute -top-5 right-2 pointer-events-none">
                  {['Z', 'z', 'z'].map((ch, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, y: 4, x: 0 }}
                      animate={{
                        opacity: [0, 1, 0],
                        y: [2, -14 - idx * 5, -24 - idx * 5],
                        x: [0, 6 + idx * 3, 10 + idx * 4],
                      }}
                      transition={{
                        duration: 2.0,
                        repeat: Infinity,
                        delay: idx * 0.45,
                        ease: 'easeOut',
                      }}
                      className="inline-block font-display font-extrabold text-xs text-amber-600"
                    >
                      {ch}
                    </motion.span>
                  ))}
                </div>
              )}
            </AnimatePresence>

            {/* Compact Pokéball Best-Deal Mini-Button when Speech Bubble is hidden */}
            {(isWalkingOrRunning || state === 'sleep') && (
              <button
                type="button"
                onClick={handleFindBestDeal}
                title="Find best discounted deal! (Pokéball)"
                aria-label="Run to best discounted product"
                className="absolute -right-2 top-2 z-20 w-7 h-7 rounded-full bg-white/95 hover:bg-amber-50 border border-amber-300 shadow-md flex items-center justify-center transition-transform hover:scale-110 active:scale-90"
              >
                <PokeballIcon className="w-4 h-4" />
              </button>
            )}

            {/* Side Speech Bubble */}
            <AnimatePresence>
              {!isWalkingOrRunning && state !== 'sleep' && (
                <motion.div
                  key={`${state}-${targetProductId ?? 'free'}-${speech}`}
                  initial={{ opacity: 0, scale: 0.9, x: showBubbleOnLeft ? 6 : -6 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.18 }}
                  className={`absolute z-30 flex items-center gap-1.5 backdrop-blur-md shadow-md rounded-2xl pl-2.5 pr-1.5 py-1.5 text-[11px] font-semibold border ${
                    showBubbleOnLeft
                      ? 'right-full mr-1 top-3 max-w-[168px] sm:max-w-[195px]'
                      : 'left-1/2 -translate-x-1/2 bottom-full mb-1 whitespace-nowrap'
                  } ${
                    state === 'headpat'
                      ? 'bg-rose-50/95 border-rose-300 text-rose-900'
                      : state === 'poke' || state === 'pokeball'
                        ? 'bg-amber-100/95 border-amber-400 text-amber-950'
                        : state === 'drag'
                          ? 'bg-orange-50/95 border-orange-300 text-orange-950'
                          : 'bg-white/95 border-amber-300 text-slate-800'
                  }`}
                >
                  {showBubbleOnLeft && (
                    <span
                      aria-hidden="true"
                      className="absolute -right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-inherit border-r border-t border-inherit"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (targetProduct) {
                        onInspectProduct(targetProduct);
                      } else {
                        pickNextProductSpot('run');
                      }
                    }}
                    className="text-left leading-snug hover:text-amber-700 transition-colors line-clamp-2"
                  >
                    {speech}
                  </button>

                  <button
                    type="button"
                    onClick={handleFindBestDeal}
                    title="Find best discounted deal! (Pokéball)"
                    aria-label="Run to best discounted product"
                    className="w-5 h-5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 flex items-center justify-center shrink-0 transition-transform active:scale-90"
                  >
                    <PokeballIcon className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMinimized(true);
                    }}
                    aria-label="Minimize Pikachu pet"
                    className="w-4 h-4 rounded-full hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 flex items-center justify-center shrink-0"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Authentic 46-Frame Shimeji Pikachu Sprite */}
            <motion.div
              onPointerDown={handlePointerDown}
              role="button"
              tabIndex={0}
              aria-label="Interactive Pikachu Pet. Drag to move, hover ears to headpat, or tap for electric spark."
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (targetProduct) onInspectProduct(targetProduct);
                }
              }}
              animate={
                isDropping
                  ? { rotate: [-6, 6, -6], y: [0, -3, 0] }
                  : state === 'poke'
                    ? { y: [0, -10, 0], rotate: [0, -5, 5, 0] }
                    : state === 'drag'
                      ? { rotate: [-4, 4, -4] }
                      : state === 'headpat'
                        ? { y: [0, -3, 0] }
                        : isWalkingOrRunning
                          ? { y: [0, -2.5, 0] }
                          : { y: 0, rotate: 0 }
              }
              transition={{
                duration: isDropping
                  ? 1.5
                  : state === 'poke'
                    ? 0.35
                    : state === 'drag'
                      ? 0.38
                      : isWalkingOrRunning
                        ? 0.28
                        : 0.4,
                repeat:
                  isDropping || isWalkingOrRunning || state === 'drag' || state === 'headpat'
                    ? Infinity
                    : 0,
                ease: 'easeInOut',
              }}
              className={`relative w-[96px] h-[96px] sm:w-[128px] sm:h-[128px] touch-none focus-visible:outline-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              {/* Dedicated Headpat Hover Zone on Ears/Head */}
              <div
                onMouseEnter={handleHeadMouseEnter}
                onMouseLeave={handleHeadMouseLeave}
                className="absolute top-0 left-2 right-2 h-[48%] z-30 rounded-t-full"
                title="Hover to headpat Pikachu!"
              />

              {/* Subtle Contact Ground Shadow on top of the Order Now Box */}
              {!isDragging && !isDropping && (
                <div
                  aria-hidden="true"
                  className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-2 rounded-full bg-slate-950/20 blur-[1.5px] transition-all duration-200 ${
                    state === 'sleep' || state === 'yawn'
                      ? 'w-[72%]'
                      : isWalkingOrRunning
                        ? 'w-[46%]'
                        : 'w-[58%]'
                  }`}
                />
              )}

              {/* Horizontal Flip Wrapper separated from Motion transform */}
              <div
                className={`relative w-full h-full ${
                  facingRight ? '-scale-x-100' : ''
                }`}
              >
                <img
                  src={currentSpriteSrc}
                  alt="Pikachu Shimeji Pet"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  style={{ imageRendering: '-webkit-optimize-contrast' }}
                  className="w-full h-full object-contain object-bottom contrast-[1.07] saturate-[1.08] drop-shadow-[0_2px_4px_rgba(15,23,42,0.16)] pointer-events-none select-none"
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
  );
}
