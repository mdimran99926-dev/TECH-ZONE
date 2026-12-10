import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { formatBDT } from '../data/initialData';
import { Product } from '../types';

interface ChibiMascotProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
}

type MascotState =
  | 'walk'
  | 'run'
  | 'sit'
  | 'heh'
  | 'waku_waku'
  | 'poke'
  | 'drag'
  | 'yawn'
  | 'sleep'
  | 'idle';

const ANYA_HEAD_SPRITE = '/assets/aistudio/chara_anya_1_973da0d1.webp';

const HEH_LINES = [
  'Heh! Look at this deal! 👀',
  'You want to buy this, don’t you?',
  'Waku Waku! এটার দারুণ অফার! 👀🥜',
  'Heh... I read your mind. Buy it!',
];

const POKE_LINES = [
  'Ehh?! Don’t poke me!',
  'Give me peanuts! 🥜',
  'Hmph! Stop poking!',
  'Ack! Not the hair cones!',
];

export function ChibiMascot({ products, onInspectProduct }: ChibiMascotProps) {
  const [minimized, setMinimized] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 24, y: 240 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [state, setState] = useState<MascotState>('idle');
  const [targetProductId, setTargetProductId] = useState<string | null>(null);
  const [speech, setSpeech] = useState<string>('Waku Waku! এটার দারুণ অফার! 👀🥜');
  const [isBlinking, setIsBlinking] = useState(false);
  const [pupilOffset, setPupilOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const posRef = useRef({ x: 24, y: 240 });
  const stateRef = useRef<MascotState>('idle');
  const facingLeftRef = useRef(false);
  const targetProductIdRef = useRef<string | null>(null);

  const moveTimerRef = useRef<number | null>(null);
  const strollTimerRef = useRef<number | null>(null);
  const headpatTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const yawnTimerRef = useRef<number | null>(null);
  const pokeTimerRef = useRef<number | null>(null);

  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    facingLeftRef.current = facingLeft;
  }, [facingLeft]);

  useEffect(() => {
    targetProductIdRef.current = targetProductId;
  }, [targetProductId]);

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
  }, []);

  // ViewBox is 0..120 x 0..158 (ratio 120:158)
  const getMascotDimensions = () => {
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    return {
      isMobile,
      mascotW: isMobile ? 96 : 114,
      mascotH: isMobile ? 126 : 150,
    };
  };

  // Anchor precisely to the Order Now button:
  // - walkY: shoes at SVG y=148 (93.6% of 158) step cleanly onto Order Now top border!
  // - seatY: seated bottom & resting palms at SVG y=111 (70.2% of 158) rest on Order Now top border!
  const getOrderBtnAnchors = useCallback((cardEl: HTMLElement) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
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

    const seatY = Math.max(66, Math.min(btnRect.top - mascotH * 0.695, vh - mascotH - 60));
    const walkY = Math.max(66, Math.min(btnRect.top - mascotH * 0.936, vh - mascotH - 60));

    return { seatX, walkStartX, seatY, walkY, btnRect };
  }, []);

  const moveToProductCard = useCallback(
    (cardEl: HTMLElement, mode: 'walk' | 'run' | 'sit', customSpeech?: string) => {
      const { seatX, walkStartX, seatY, walkY } = getOrderBtnAnchors(cardEl);
      const prodId = cardEl.dataset.productCard ?? null;
      setTargetProductId(prodId);

      const matched = products.find((p) => p.id === prodId);
      if (customSpeech) {
        setSpeech(customSpeech);
      } else if (matched) {
        if (matched.discountPercent && matched.discountPercent >= 15) {
          setSpeech(`Waku Waku! -${matched.discountPercent}% দারুণ অফার! 👀🥜`);
        } else {
          setSpeech(`Waku Waku! এটার দারুণ অফার! 👀🥜`);
        }
      }

      clearMoveTimers();

      if (mode === 'sit') {
        setFacingLeft(false);
        posRef.current = { x: seatX, y: seatY };
        setPos({ x: seatX, y: seatY });
        setState('sit');
        return;
      }

      // Phase 1: Arrive smoothly on the left side of this product's Order Now box
      const landX = Math.max(8, walkStartX);
      setFacingLeft(landX < posRef.current.x);
      posRef.current = { x: landX, y: walkY };
      setPos({ x: landX, y: walkY });
      setState(mode);

      const phase1Duration = mode === 'run' ? 540 : 850;
      moveTimerRef.current = window.setTimeout(() => {
        if (stateRef.current !== 'walk' && stateRef.current !== 'run') return;

        const freshEl = prodId
          ? document.querySelector<HTMLElement>(`[data-product-card="${prodId}"]`)
          : cardEl;
        const fresh = getOrderBtnAnchors(freshEl ?? cardEl);

        // Phase 2: Step cleanly with bent knees across the top of the Order Now box!
        setFacingLeft(false);
        posRef.current = { x: fresh.seatX, y: fresh.walkY };
        setPos({ x: fresh.seatX, y: fresh.walkY });
        setState('walk');

        strollTimerRef.current = window.setTimeout(() => {
          if (stateRef.current !== 'walk') return;
          const settleEl = prodId
            ? document.querySelector<HTMLElement>(`[data-product-card="${prodId}"]`)
            : cardEl;
          const settled = getOrderBtnAnchors(settleEl ?? cardEl);

          // Phase 3: Bend knees & sit calmly right on top of the Order Now button!
          setFacingLeft(false);
          posRef.current = { x: settled.seatX, y: settled.seatY };
          setPos({ x: settled.seatX, y: settled.seatY });
          const strikeHeh = Math.random() < 0.4;
          setState(strikeHeh ? 'heh' : 'sit');
          if (strikeHeh && !customSpeech) {
            setSpeech(HEH_LINES[Math.floor(Math.random() * HEH_LINES.length)]);
          }
        }, 1250);
      }, phase1Duration);
    },
    [clearMoveTimers, getOrderBtnAnchors, products]
  );

  // Walk strictly back & forth ON TOP OF the current Order Now button
  const strollOnCurrentOrderBox = useCallback(() => {
    const prodId = targetProductIdRef.current;
    if (!prodId) return false;
    const cardEl = document.querySelector<HTMLElement>(`[data-product-card="${prodId}"]`);
    if (!cardEl) return false;

    const { seatX, walkStartX, seatY, walkY, btnRect } = getOrderBtnAnchors(cardEl);
    if (btnRect.top < 115 || btnRect.bottom > window.innerHeight - 62) return false;

    clearMoveTimers();
    setFacingLeft(true);
    posRef.current = { x: walkStartX, y: walkY };
    setPos({ x: walkStartX, y: walkY });
    setState('walk');
    setSpeech('Order Now তে ক্লিক করবে? 👀');

    moveTimerRef.current = window.setTimeout(() => {
      if (stateRef.current !== 'walk') return;
      setFacingLeft(false);
      posRef.current = { x: seatX, y: walkY };
      setPos({ x: seatX, y: walkY });

      strollTimerRef.current = window.setTimeout(() => {
        if (stateRef.current !== 'walk') return;
        posRef.current = { x: seatX, y: seatY };
        setPos({ x: seatX, y: seatY });
        setState('sit');
        setSpeech('Waku Waku! এটার দারুণ অফার! 👀🥜');
      }, 1250);
    }, 1250);

    return true;
  }, [clearMoveTimers, getOrderBtnAnchors]);

  const pickNextProductSpot = useCallback(
    (mode: 'walk' | 'run' = 'walk') => {
      if (typeof window === 'undefined') return;
      if (
        mode === 'walk' &&
        (stateRef.current === 'drag' ||
          stateRef.current === 'waku_waku' ||
          stateRef.current === 'poke' ||
          stateRef.current === 'sleep' ||
          stateRef.current === 'yawn' ||
          stateRef.current === 'walk' ||
          stateRef.current === 'run')
      ) {
        return;
      }

      if (mode === 'walk' && targetProductIdRef.current && Math.random() < 0.5) {
        if (strollOnCurrentOrderBox()) return;
      }

      const vh = window.innerHeight;
      const cards = Array.from(
        document.querySelectorAll<HTMLElement>('[data-product-card]')
      );

      const visibleCards = cards.filter((el) => {
        const pid = el.dataset.productCard;
        const btn = pid
          ? el.querySelector<HTMLElement>(`[data-order-now-btn="${pid}"]`)
          : null;
        const r = (btn ?? el).getBoundingClientRect();
        return r.top >= 120 && r.bottom <= vh - 66 && r.width > 40;
      });

      if (visibleCards.length > 0) {
        const others = visibleCards.filter(
          (c) => c.dataset.productCard !== targetProductIdRef.current
        );
        const pool = others.length > 0 ? others : visibleCards;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        moveToProductCard(chosen, mode);
      } else {
        const { mascotH } = getMascotDimensions();
        const parkX = 16;
        const parkY = Math.max(150, vh - mascotH - 82);
        setFacingLeft(false);
        posRef.current = { x: parkX, y: parkY };
        setPos({ x: parkX, y: parkY });
        setState('idle');
        setTargetProductId(null);
        setSpeech('নিচে প্রোডাক্টে আসো! 🥜');
      }
    },
    [moveToProductCard, strollOnCurrentOrderBox]
  );

  // Peanut Button: Run straight to the highest-discounted product on the page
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
    if (!best) {
      pickNextProductSpot('run');
      return;
    }

    const el = domCardMap.get(best.id);
    if (el) {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top < 75 || rect.bottom > vh - 75) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => {
          moveToProductCard(
            el,
            'run',
            `Peanuts! Best deal: -${best.discountPercent ?? 20}% off! 🥜`
          );
        }, 420);
      } else {
        moveToProductCard(
          el,
          'run',
          `Peanuts! Best deal: -${best.discountPercent ?? 20}% off! 🥜`
        );
      }
    }
  };

  // Initial landing & periodic Order Now strolls
  useEffect(() => {
    if (minimized) return;

    const initTimer = window.setTimeout(() => {
      pickNextProductSpot('walk');
    }, 550);

    const roamInterval = window.setInterval(() => {
      pickNextProductSpot('walk');
    }, 9500);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(roamInterval);
      clearMoveTimers();
    };
  }, [minimized, pickNextProductSpot, clearMoveTimers]);

  // Cursor glint tracking, proximity 'Heh' tease, and 10s inactivity Sleep cycle
  useEffect(() => {
    if (minimized) return;

    const resetSleepTimer = () => {
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
      if (yawnTimerRef.current) window.clearTimeout(yawnTimerRef.current);

      if (stateRef.current === 'sleep' || stateRef.current === 'yawn') {
        setFacingLeft(false);
        setState(targetProductIdRef.current ? 'sit' : 'idle');
        setSpeech('Waku! I’m awake! ✨');
      }

      sleepTimerRef.current = window.setTimeout(() => {
        if (
          stateRef.current === 'drag' ||
          stateRef.current === 'waku_waku' ||
          stateRef.current === 'poke'
        ) {
          return;
        }
        setFacingLeft(false);
        setState('yawn');
        setSpeech('*Yawn...* sleepy...');
        yawnTimerRef.current = window.setTimeout(() => {
          if (stateRef.current === 'yawn') {
            setState('sleep');
          }
        }, 1200);
      }, 10000);
    };

    const handlePointer = (clientX: number, clientY: number) => {
      resetSleepTimer();

      const { mascotW, mascotH } = getMascotDimensions();
      const eyeCenterX = posRef.current.x + mascotW * 0.5;
      const eyeCenterY = posRef.current.y + mascotH * 0.3;
      const dx = clientX - eyeCenterX;
      const dy = clientY - eyeCenterY;
      const dist = Math.hypot(dx, dy) || 1;

      const factor = Math.min(1, dist / 150);
      const signedDx = facingLeftRef.current ? -dx : dx;
      setPupilOffset({
        x: (signedDx / dist) * 1.4 * factor,
        y: (dy / dist) * 1.1 * factor,
      });

      if (dist < 120 && dist > 45 && stateRef.current === 'sit') {
        if (Math.random() < 0.04) {
          setState('heh');
          setSpeech(HEH_LINES[Math.floor(Math.random() * HEH_LINES.length)]);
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

  // Natural periodic eye blinking
  useEffect(() => {
    if (minimized) return;
    const blinkInt = window.setInterval(() => {
      setIsBlinking(true);
      window.setTimeout(() => setIsBlinking(false), 135);
    }, 3800);
    return () => window.clearInterval(blinkInt);
  }, [minimized]);

  // Keep locked onto the Order Now box during scroll/resize
  useEffect(() => {
    if (minimized) return;

    const handleScroll = () => {
      if (isDragging) return;
      if (
        stateRef.current === 'walk' ||
        stateRef.current === 'run' ||
        stateRef.current === 'drag'
      ) {
        return;
      }

      if (!targetProductIdRef.current) {
        pickNextProductSpot('walk');
        return;
      }

      const el = document.querySelector<HTMLElement>(
        `[data-product-card="${targetProductIdRef.current}"]`
      );
      if (!el) return;
      const btn = el.querySelector<HTMLElement>(
        `[data-order-now-btn="${targetProductIdRef.current}"]`
      );
      const r = (btn ?? el).getBoundingClientRect();
      const vh = window.innerHeight;

      if (r.top < 110 || r.bottom > vh - 60) {
        if (stateRef.current !== 'sleep' && stateRef.current !== 'waku_waku') {
          pickNextProductSpot('walk');
        }
        return;
      }

      const { seatX, seatY } = getOrderBtnAnchors(el);
      posRef.current = { x: seatX, y: seatY };
      setPos({ x: seatX, y: seatY });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [getOrderBtnAnchors, isDragging, minimized, pickNextProductSpot]);

  // Pointer Drag & Drop + Poke handling
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    clearMoveTimers();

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
        setFacingLeft(false);
        setState('drag');
        setSpeech('Wahh?! Put me down!');
      }

      if (start.moved) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const { mascotW, mascotH } = getMascotDimensions();
        const nextX = Math.min(Math.max(8, start.origX + dx), vw - mascotW - 8);
        const nextY = Math.min(Math.max(52, start.origY + dy), vh - mascotH - 40);
        posRef.current = { x: nextX, y: nextY };
        setPos({ x: nextX, y: nextY });
      }
    };

    const onPointerUp = (upEvt: PointerEvent) => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);

      const start = dragStartRef.current;
      dragStartRef.current = null;
      setIsDragging(false);

      if (start?.moved) {
        const cards = Array.from(
          document.querySelectorAll<HTMLElement>('[data-product-card]')
        );
        const droppedOn = cards.find((card) => {
          const r = card.getBoundingClientRect();
          return (
            upEvt.clientX >= r.left - 12 &&
            upEvt.clientX <= r.right + 12 &&
            upEvt.clientY >= r.top - 24 &&
            upEvt.clientY <= r.bottom + 14
          );
        });

        if (droppedOn) {
          const prod = products.find(
            (p) => p.id === droppedOn.dataset.productCard
          );
          setFacingLeft(false);
          moveToProductCard(
            droppedOn,
            'sit',
            prod
              ? `Ooh! ${prod.name.split(' ').slice(0, 2).join(' ')} (${formatBDT(prod.price)})`
              : 'Heh! Nice drop!'
          );
        } else {
          setFacingLeft(false);
          setTargetProductId(null);
          setState('idle');
          setSpeech('Whew! Safe landing!');
        }
        return;
      }

      // Tap / Poke!
      if (stateRef.current === 'sleep' || stateRef.current === 'yawn') {
        setFacingLeft(false);
        setState(targetProductIdRef.current ? 'sit' : 'idle');
        setSpeech('Ehh?! I was dreaming of peanuts!');
        return;
      }

      setFacingLeft(false);
      setState('poke');
      setSpeech(POKE_LINES[Math.floor(Math.random() * POKE_LINES.length)]);
      pokeTimerRef.current = window.setTimeout(() => {
        pickNextProductSpot('run');
      }, 920);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Headpat Hover (1.5 seconds over her pink hair)
  const handleHeadMouseEnter = () => {
    if (isDragging) return;
    if (headpatTimerRef.current) window.clearTimeout(headpatTimerRef.current);
    headpatTimerRef.current = window.setTimeout(() => {
      if (stateRef.current !== 'drag') {
        clearMoveTimers();
        setFacingLeft(false);
        setState('waku_waku');
        setSpeech('Waku Waku! ✨');
      }
    }, 1500);
  };

  const handleHeadMouseLeave = () => {
    if (headpatTimerRef.current) {
      window.clearTimeout(headpatTimerRef.current);
      headpatTimerRef.current = null;
    }
    if (stateRef.current === 'waku_waku') {
      setState(targetProductIdRef.current ? 'sit' : 'idle');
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
        title="Call Anya Mascot"
        className="fixed left-3 bottom-24 md:bottom-6 z-40 h-10 px-3.5 rounded-full bg-white/95 backdrop-blur-md border border-pink-300 shadow-lg flex items-center gap-1.5 text-xs font-bold text-slate-900"
      >
        <span aria-hidden="true">🥜</span>
        <span>Waku Guide</span>
      </motion.button>
    );
  }

  const isWalkingOrRunning = state === 'walk' || state === 'run';
  const showBubbleOnLeft = pos.x >= 175;
  const strideDur = state === 'run' ? 0.36 : 0.58;

  return (
    <motion.div
      aria-live="polite"
      className="fixed top-0 left-0 z-40 pointer-events-none select-none"
      animate={{ x: pos.x, y: pos.y }}
      transition={
        isDragging
          ? { duration: 0 }
          : {
              type: 'tween',
              duration: state === 'run' ? 0.54 : state === 'walk' ? 1.2 : 0.24,
              ease: state === 'walk' ? 'linear' : [0.22, 1, 0.36, 1],
            }
      }
    >
      <div className="relative pointer-events-auto">
        {/* Ambient Sparkles & Pink Music Notes */}
        {!isWalkingOrRunning && state !== 'sleep' && (
          <div className="pointer-events-none">
            <motion.span
              animate={{ opacity: [0.45, 1, 0.45], scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -right-1.5 top-6 text-amber-400 text-xs select-none"
            >
              ✦
            </motion.span>
            <motion.span
              animate={{ opacity: [0.35, 0.9, 0.35], y: [0, -4, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="absolute -left-2 top-20 text-rose-400 text-xs font-bold select-none"
            >
              ♪
            </motion.span>
          </div>
        )}

        {/* Floating Pink Hearts during Headpat (Waku Waku) */}
        <AnimatePresence>
          {state === 'waku_waku' && (
            <div className="absolute -top-7 inset-x-0 flex justify-center pointer-events-none">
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
                  className="text-pink-500 text-sm font-bold drop-shadow-xs"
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
            <div className="absolute -top-6 right-2 pointer-events-none">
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
                  className="inline-block font-display font-extrabold text-xs text-violet-700"
                >
                  {ch}
                </motion.span>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Compact Floating Peanut Mini-Button when Speech Bubble is hidden */}
        {(isWalkingOrRunning || state === 'sleep') && (
          <button
            type="button"
            onClick={handleFindBestDeal}
            title="Find best discounted deal! (Peanut)"
            aria-label="Run to best discounted product"
            className="absolute -right-2 top-6 z-20 w-7 h-7 rounded-full bg-amber-100/95 hover:bg-amber-200 border border-amber-300 shadow-md flex items-center justify-center text-sm transition-transform hover:scale-110 active:scale-90"
          >
            🥜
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
                  ? 'right-full mr-1 top-6 max-w-[168px] sm:max-w-[195px]'
                  : 'left-1/2 -translate-x-1/2 bottom-full mb-1 whitespace-nowrap'
              } ${
                state === 'waku_waku'
                  ? 'bg-pink-50/95 border-pink-300 text-pink-900'
                  : state === 'heh'
                    ? 'bg-amber-50/95 border-amber-300 text-amber-950'
                    : state === 'poke' || state === 'drag'
                      ? 'bg-rose-50/95 border-rose-300 text-rose-900'
                      : 'bg-white/95 border-pink-200 text-slate-800'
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
                className="text-left leading-snug hover:text-violet-700 transition-colors line-clamp-2"
              >
                {speech}
              </button>

              <button
                type="button"
                onClick={handleFindBestDeal}
                title="Find best discounted deal! (Peanut)"
                aria-label="Run to best discounted product"
                className="w-5 h-5 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 flex items-center justify-center text-[11px] shrink-0 transition-transform active:scale-90"
              >
                🥜
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMinimized(true);
                }}
                aria-label="Minimize mascot"
                className="w-4 h-4 rounded-full hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 flex items-center justify-center shrink-0"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hybrid Chibi Character: Official Flawless Anya Head + True Jointed Bending-Knee SVG Body */}
        <motion.div
          onPointerDown={handlePointerDown}
          role="button"
          tabIndex={0}
          aria-label="Interactive Anya Mascot. Drag to move, hover head to pat, or tap to poke."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (targetProduct) onInspectProduct(targetProduct);
            }
          }}
          animate={
            state === 'poke'
              ? { y: [0, -14, 0], rotate: [0, -6, 6, 0] }
              : state === 'drag'
                ? { rotate: [-4, 4, -4] }
                : state === 'waku_waku'
                  ? { y: [0, -3, 0] }
                  : isWalkingOrRunning
                    ? { y: [0, -3.5, 0, -3.5, 0] }
                    : { y: [0, -0.8, 0] }
          }
          transition={{
            duration:
              state === 'poke'
                ? 0.42
                : state === 'drag'
                  ? 0.35
                  : isWalkingOrRunning
                    ? strideDur
                    : 2.5,
            repeat: state === 'poke' ? 0 : Infinity,
            ease: 'easeInOut',
          }}
          className={`relative w-[96px] h-[126px] sm:w-[114px] sm:h-[150px] touch-none focus-visible:outline-none drop-shadow-[0_6px_14px_rgba(15,23,42,0.2)] ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Dedicated Headpat Hover Zone on Pink Hair */}
          <div
            onMouseEnter={handleHeadMouseEnter}
            onMouseLeave={handleHeadMouseLeave}
            className="absolute top-0 left-2 right-2 h-[50%] z-30 rounded-t-full"
            title="Hover to headpat!"
          />

          {/* Flip Wrapper (keeps -scale-x-100 separate from Motion transform!) */}
          <div
            className={`relative w-full h-full transition-transform duration-200 ${
              facingLeft ? '-scale-x-100' : ''
            }`}
          >
            {/* 1. ARTICULATED SVG BODY WITH BENDING KNEES & JOINTED ARMS (viewBox 120x158) */}
            <svg
              viewBox="0 0 120 158"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="anyaBodyDress" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#2B2436" />
                  <stop offset="100%" stopColor="#191520" />
                </linearGradient>
                <linearGradient id="anyaBodyGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FEF08A" />
                  <stop offset="50%" stopColor="#EAB308" />
                  <stop offset="100%" stopColor="#A16207" />
                </linearGradient>
                <linearGradient id="anyaBodySkin" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FFF1E8" />
                  <stop offset="100%" stopColor="#FCD8C6" />
                </linearGradient>
              </defs>

              {/* Grounding Contact Shadow directly on top of the Order Now box */}
              {!isDragging && (
                <ellipse
                  cx="60"
                  cy={isWalkingOrRunning ? 149 : 111.5}
                  rx={isWalkingOrRunning ? 19 : 34}
                  ry={isWalkingOrRunning ? 3.2 : 5}
                  fill="#0F172A"
                  opacity={isWalkingOrRunning ? 0.18 : 0.22}
                />
              )}

              {/* === SMOOTH CONTINUOUS WALKING LEGS / STRAIGHT SEATED LEGS === */}
              {isWalkingOrRunning ? (
                /* SMOOTH NORMAL CHIBI WALK CYCLE (No broken knee joint!) */
                <g>
                  {/* Left Leg (One solid continuous leg + sock + shoe) */}
                  <motion.g
                    animate={{
                      rotate: [13, 0, -13, 0, 13],
                      y: [0, -3.5, 0, 0, 0],
                    }}
                    transition={{
                      duration: strideDur,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{ transformOrigin: '53.5px 102px' }}
                  >
                    <path
                      d="M50 102 L49.5 124 L57.5 124 L57 102 Z"
                      fill="url(#anyaBodySkin)"
                      stroke="#7A4945"
                      strokeWidth="1"
                    />
                    <path
                      d="M49.5 122 L49.2 142 L57.5 142 L57.5 122 Z"
                      fill="#F8FAFC"
                      stroke="#64748B"
                      strokeWidth="1"
                    />
                    <path
                      d="M49 141 C48 144, 49.5 148, 55.5 148 C60 148, 61 144, 57.5 141 Z"
                      fill="#2B1B22"
                      stroke="#1A0F14"
                      strokeWidth="1"
                    />
                    <path d="M50 142.5 Q53.8 144.2 57.5 142.5" fill="none" stroke="#F8FAFC" strokeWidth="1.15" />
                  </motion.g>

                  {/* Right Leg (Smooth opposite stride) */}
                  <motion.g
                    animate={{
                      rotate: [-13, 0, 13, 0, -13],
                      y: [0, 0, 0, -3.5, 0],
                    }}
                    transition={{
                      duration: strideDur,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{ transformOrigin: '66.5px 102px' }}
                  >
                    <path
                      d="M63 102 L62.5 124 L70.5 124 L70 102 Z"
                      fill="url(#anyaBodySkin)"
                      stroke="#7A4945"
                      strokeWidth="1"
                    />
                    <path
                      d="M62.5 122 L62.5 142 L70.8 142 L70.5 122 Z"
                      fill="#F8FAFC"
                      stroke="#64748B"
                      strokeWidth="1"
                    />
                    <path
                      d="M62.5 141 C61.5 144, 63 148, 69 148 C73.5 148, 74.5 144, 71 141 Z"
                      fill="#2B1B22"
                      stroke="#1A0F14"
                      strokeWidth="1"
                    />
                    <path d="M63 142.5 Q66.8 144.2 70.5 142.5" fill="none" stroke="#F8FAFC" strokeWidth="1.15" />
                  </motion.g>
                </g>
              ) : state === 'drag' ? (
                /* DANGLING LEGS WHILE HELD IN THE AIR */
                <g>
                  <motion.g
                    animate={{ rotate: [-12, 12, -12] }}
                    transition={{ duration: 0.35, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '53px 104px' }}
                  >
                    <path d="M50 104 L48 124 L56 124 L57 104 Z" fill="url(#anyaBodySkin)" stroke="#7A4945" strokeWidth="1" />
                    <path d="M48 122 L47 141 L55 141 L56 122 Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="1" />
                    <ellipse cx="51" cy="143" rx="5" ry="3.4" fill="#2B1B22" stroke="#1A0F14" strokeWidth="1" />
                  </motion.g>
                  <motion.g
                    animate={{ rotate: [12, -12, 12] }}
                    transition={{ duration: 0.35, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '67px 104px' }}
                  >
                    <path d="M63 104 L64 124 L72 124 L70 104 Z" fill="url(#anyaBodySkin)" stroke="#7A4945" strokeWidth="1" />
                    <path d="M64 122 L65 141 L73 141 L72 122 Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="1" />
                    <ellipse cx="69" cy="143" rx="5" ry="3.4" fill="#2B1B22" stroke="#1A0F14" strokeWidth="1" />
                  </motion.g>
                </g>
              ) : (
                /* STRAIGHT & SYMMETRIC SEATED POSE (Legs hanging cleanly straight down over Order Now!) */
                <g>
                  {/* Left Seated Leg (Straight down) */}
                  <path
                    d="M46 103 L45.5 119 L54.5 119 L55 103 Z"
                    fill="url(#anyaBodySkin)"
                    stroke="#7A4945"
                    strokeWidth="1"
                  />
                  <ellipse cx="50" cy="116" rx="2.8" ry="1.6" fill="#FFF7F2" opacity="0.7" />
                  <path
                    d="M45.5 118 L45.5 137 L54.5 137 L54.5 118 Z"
                    fill="#F8FAFC"
                    stroke="#64748B"
                    strokeWidth="1"
                  />
                  <path
                    d="M45 136.5 C43.5 139.5, 45 143.5, 50 143.5 C55 143.5, 56.5 139.5, 55 136.5 Z"
                    fill="#2B1B22"
                    stroke="#1A0F14"
                    strokeWidth="1"
                  />
                  <path d="M46 138 Q50 140 54 138" fill="none" stroke="#F8FAFC" strokeWidth="1.15" />

                  {/* Right Seated Leg (Straight down) */}
                  <path
                    d="M65 103 L65.5 119 L74.5 119 L74 103 Z"
                    fill="url(#anyaBodySkin)"
                    stroke="#7A4945"
                    strokeWidth="1"
                  />
                  <ellipse cx="70" cy="116" rx="2.8" ry="1.6" fill="#FFF7F2" opacity="0.7" />
                  <path
                    d="M65.5 118 L65.5 137 L74.5 137 L74.5 118 Z"
                    fill="#F8FAFC"
                    stroke="#64748B"
                    strokeWidth="1"
                  />
                  <path
                    d="M65 136.5 C63.5 139.5, 65 143.5, 70 143.5 C75 143.5, 76.5 139.5, 75 136.5 Z"
                    fill="#2B1B22"
                    stroke="#1A0F14"
                    strokeWidth="1"
                  />
                  <path d="M66 138 Q70 140 74 138" fill="none" stroke="#F8FAFC" strokeWidth="1.15" />
                </g>
              )}

              {/* === RIGHT ARM (Swings on walk; rests palm flat on Order Now beside right hip when sitting like anya_sit!) === */}
              <motion.g
                animate={
                  state === 'drag'
                    ? { rotate: -38 }
                    : isWalkingOrRunning
                      ? { rotate: [20, 0, -20, 0, 20] }
                      : state === 'waku_waku'
                        ? { rotate: [-10, 6, -10] }
                        : { rotate: 0 }
                }
                transition={{
                  duration: isWalkingOrRunning ? strideDur : 0.7,
                  repeat: isWalkingOrRunning || state === 'waku_waku' ? Infinity : 0,
                  ease: 'easeInOut',
                }}
                style={{ transformOrigin: '74px 77px' }}
              >
                <path
                  d={
                    isWalkingOrRunning || state === 'drag'
                      ? 'M74 75 L91 96 L84 101 L70 84 Z'
                      : 'M74 75 L93 102 L86 106 L70 84 Z'
                  }
                  fill="url(#anyaBodyDress)"
                  stroke="#15111B"
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
                <path
                  d={isWalkingOrRunning || state === 'drag' ? 'M83 98 L89.5 93' : 'M85 103 L92 99'}
                  stroke="url(#anyaBodyGold)"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d={isWalkingOrRunning || state === 'drag' ? 'M84.2 99 L90.2 94' : 'M86 104 L92.8 100'}
                  stroke="#92400E"
                  strokeWidth="0.8"
                  strokeDasharray="1.5 2"
                />
                {/* Open Palm resting gracefully on top of Order Now box beside hip */}
                <path
                  d={
                    isWalkingOrRunning || state === 'drag'
                      ? 'M86 99 C89 101, 95 103, 95 106 C93 107.5, 88 106, 85 102.5 Z'
                      : 'M88 104 C92 105.5, 99 107, 100 109.5 C98 111.5, 92 110.5, 87 107.5 Z'
                  }
                  fill="url(#anyaBodySkin)"
                  stroke="#7A4945"
                  strokeWidth="0.95"
                />
              </motion.g>

              {/* === LEFT ARM (Swings on walk; rests palm flat beside left hip when sitting like anya_sit!) === */}
              <motion.g
                animate={
                  state === 'drag'
                    ? { rotate: 38 }
                    : isWalkingOrRunning
                      ? { rotate: [-20, 0, 20, 0, -20] }
                      : { rotate: 0 }
                }
                transition={{
                  duration: isWalkingOrRunning ? strideDur : 0.7,
                  repeat: isWalkingOrRunning ? Infinity : 0,
                  ease: 'easeInOut',
                }}
                style={{ transformOrigin: '46px 77px' }}
              >
                <path
                  d={
                    isWalkingOrRunning || state === 'drag'
                      ? 'M46 75 L27 96 L33 101 L50 84 Z'
                      : 'M46 75 L26 101 L33 105 L50 84 Z'
                  }
                  fill="url(#anyaBodyDress)"
                  stroke="#15111B"
                  strokeWidth="1.1"
                  strokeLinejoin="round"
                />
                <path
                  d={isWalkingOrRunning || state === 'drag' ? 'M28.5 94 L34.5 99' : 'M27 98 L34 102.5'}
                  stroke="url(#anyaBodyGold)"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <path
                  d={isWalkingOrRunning || state === 'drag' ? 'M27.8 95 L33.8 100' : 'M26.5 99 L33.5 103.5'}
                  stroke="#92400E"
                  strokeWidth="0.8"
                  strokeDasharray="1.5 2"
                />
                {/* Open Palm resting flat on Order Now box beside left hip (matching anya_sit_aa199495.png!) */}
                <path
                  d={
                    isWalkingOrRunning || state === 'drag'
                      ? 'M29 98 C25 100, 21 103, 22 105.5 C24 107, 29 105, 31 101.5 Z'
                      : 'M29 103 C25 104.5, 19 106.5, 18.5 109 C20.5 111, 26.5 109.5, 31 106.5 Z'
                  }
                  fill="url(#anyaBodySkin)"
                  stroke="#7A4945"
                  strokeWidth="0.95"
                />
              </motion.g>

              {/* === EDEN ACADEMY BLACK & GOLD DRESS (Symmetric straight sit or smooth walk!) === */}
              <g>
                {/* Neck connecting smoothly behind sprite chin (y=72) */}
                <rect x="55.5" y="68" width="9" height="8" fill="#F5C7B6" />

                {/* Dress Body & Skirt */}
                <path
                  d={
                    isWalkingOrRunning || state === 'drag'
                      ? 'M45 74 L75 74 L82 108 C71 112, 49 112, 38 108 Z'
                      : 'M46 74 L74 74 L87 108 C73 111.5, 47 111.5, 33 108 Z'
                  }
                  fill="url(#anyaBodyDress)"
                  stroke="#15111B"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                {/* Soft Dress Highlight Folds */}
                <path
                  d="M52 86 L46 105 M68 86 L74 105"
                  stroke="#3E354D"
                  strokeWidth="1.2"
                  opacity="0.7"
                />

                {/* Dashed Gold Vertical Stitching & Collar Gold Trim Square */}
                <path
                  d="M50 75 L50 81 L70 81 L70 75"
                  fill="none"
                  stroke="url(#anyaBodyGold)"
                  strokeWidth="1.6"
                />
                <path
                  d="M52 82 L47 102 M68 82 L73 102"
                  stroke="url(#anyaBodyGold)"
                  strokeWidth="1.2"
                  strokeDasharray="2.5 2.5"
                />
                <circle cx="52" cy="81.5" r="1.3" fill="#FEF08A" stroke="#92400E" strokeWidth="0.5" />
                <circle cx="68" cy="81.5" r="1.3" fill="#FEF08A" stroke="#92400E" strokeWidth="0.5" />

                {/* Ornate Gold Skirt Hem Band */}
                <path
                  d={
                    isWalkingOrRunning || state === 'drag'
                      ? 'M39.5 104 C50 108.5, 70 108.5, 80.5 104'
                      : 'M35 104.5 C48 101.5, 72 101.5, 85 104.5'
                  }
                  fill="none"
                  stroke="url(#anyaBodyGold)"
                  strokeWidth="6.2"
                  strokeLinecap="round"
                />
                <path
                  d={
                    isWalkingOrRunning || state === 'drag'
                      ? 'M41 104 C51 108, 69 108, 79 104'
                      : 'M36.5 104.5 C49 101.8, 71 101.8, 83.5 104.5'
                  }
                  fill="none"
                  stroke="#78350F"
                  strokeWidth="1.2"
                  strokeDasharray="2.2 3.2"
                />

                {/* White Collar + Crimson Ribbon Tie + Gold Button */}
                <polygon
                  points="50,73 60,81 70,73 65,71 60,74 55,71"
                  fill="#F8FAFC"
                  stroke="#94A3B8"
                  strokeWidth="0.85"
                />
                <path
                  d="M58 78 L54.5 84.5 L58.2 83.2 L60 78.5 L61.8 83.2 L65.5 84.5 L62 78 Z"
                  fill="#DC2626"
                  stroke="#991B1B"
                  strokeWidth="0.7"
                />
                <circle cx="60" cy="77.2" r="2.1" fill="#FACC15" stroke="#92400E" strokeWidth="0.75" />
              </g>
            </svg>

            {/* 2. EXACT OFFICIAL ANYA HEAD SPRITE (from chara_anya_1_973da0d1.webp) ALIGNED PIXEL-FOR-PIXEL ABOVE HER NECK */}
            <motion.div
              animate={
                state === 'yawn'
                  ? { rotate: [-3, 3, -3] }
                  : isWalkingOrRunning
                    ? { y: [0, 1.2, 0], rotate: [-1, 1, -1] }
                    : { y: 0, rotate: 0 }
              }
              transition={{
                duration: state === 'yawn' ? 0.9 : strideDur,
                repeat: isWalkingOrRunning || state === 'yawn' ? Infinity : 0,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: '50% 48%' }}
              className="pointer-events-none absolute left-[10%] right-[10%] top-[2%] h-[139.2%]"
            >
              <img
                src={ANYA_HEAD_SPRITE}
                alt="Anya Mascot"
                draggable={false}
                className="w-full h-full object-contain object-top select-none"
                style={{ clipPath: 'inset(0% 0% 62% 0%)' }}
              />

              {/* Subtle Interactive Eye/Mouth Expression Overlays aligned cleanly to the Official Head */}
              <svg
                viewBox="0 0 100 229"
                className="absolute inset-0 w-full h-full overflow-visible pointer-events-none"
              >
                {/* Cursor-reactive emerald eye glint */}
                {!isBlinking && state !== 'sleep' && state !== 'waku_waku' && state !== 'poke' && (
                  <g opacity="0.85">
                    <circle
                      cx={36.5 + pupilOffset.x}
                      cy={50.5 + pupilOffset.y}
                      r="1.15"
                      fill="#FFFFFF"
                    />
                    <circle
                      cx={63.5 + pupilOffset.x}
                      cy={50.5 + pupilOffset.y}
                      r="1.15"
                      fill="#FFFFFF"
                    />
                  </g>
                )}

                {/* Natural Blink Eyelid Flicker */}
                {isBlinking && state !== 'sleep' && state !== 'waku_waku' && (
                  <g>
                    <ellipse cx="37.5" cy="52" rx="7.5" ry="7.2" fill="#FFF0E8" />
                    <path d="M30.5 52.5 Q37.5 54 44.5 52.5" fill="none" stroke="#3B1D2A" strokeWidth="1.7" strokeLinecap="round" />
                    <ellipse cx="62.5" cy="52" rx="7.5" ry="7.2" fill="#FFF0E8" />
                    <path d="M55.5 52.5 Q62.5 54 69.5 52.5" fill="none" stroke="#3B1D2A" strokeWidth="1.7" strokeLinecap="round" />
                  </g>
                )}

                {/* Smug 'HEH' Half-Lidded Eyelids */}
                {state === 'heh' && !isBlinking && (
                  <g>
                    <path d="M29.5 44.5 H45.5 V50.5 H29.5 Z" fill="#FFF0E8" />
                    <path d="M30 50.5 Q37.5 49.5 45 50.5" fill="none" stroke="#3B1D2A" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M54.5 44.5 H70.5 V50.5 H54.5 Z" fill="#FFF0E8" />
                    <path d="M55 50.5 Q62.5 49.5 70 50.5" fill="none" stroke="#3B1D2A" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                )}

                {/* Headpat 'WAKU WAKU' Rosy Cheek Blush + Happy Arched Eyes + Cheerful Open Smile */}
                {state === 'waku_waku' && (
                  <g>
                    <ellipse cx="29" cy="60.5" rx="5.5" ry="2.6" fill="#FB7185" opacity="0.52" />
                    <ellipse cx="71" cy="60.5" rx="5.5" ry="2.6" fill="#FB7185" opacity="0.52" />
                    <ellipse cx="37.5" cy="52" rx="7.5" ry="7.5" fill="#FFF0E8" />
                    <path d="M31 53.5 Q37.5 47 44 53.5" fill="none" stroke="#3B1D2A" strokeWidth="2" strokeLinecap="round" />
                    <ellipse cx="62.5" cy="52" rx="7.5" ry="7.5" fill="#FFF0E8" />
                    <path d="M56 53.5 Q62.5 47 69 53.5" fill="none" stroke="#3B1D2A" strokeWidth="2" strokeLinecap="round" />
                    {/* Happy Open Mouth Smile like anya_sit_aa199495.png */}
                    <ellipse cx="50" cy="65.5" rx="9" ry="4" fill="#FFF0E8" />
                    <path
                      d="M42.5 63.5 Q50 64.5 57.5 63.5 C57 70, 43 70, 42.5 63.5 Z"
                      fill="#E11D48"
                      stroke="#4B252E"
                      strokeWidth="0.9"
                    />
                    <path d="M45 66.8 Q50 65.5 55 66.8 C53.5 69.2, 46.5 69.2, 45 66.8 Z" fill="#FB7185" />
                  </g>
                )}

                {/* Shocked (> <) Eyes on Poke */}
                {state === 'poke' && (
                  <g>
                    <ellipse cx="37.5" cy="52" rx="7.5" ry="7.5" fill="#FFF0E8" />
                    <path d="M32 48 L41 52 L32 56" fill="none" stroke="#3B1D2A" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                    <ellipse cx="62.5" cy="52" rx="7.5" ry="7.5" fill="#FFF0E8" />
                    <path d="M68 48 L59 52 L68 56" fill="none" stroke="#3B1D2A" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                )}

                {/* Peaceful Sleeping Closed Eyes */}
                {state === 'sleep' && (
                  <g>
                    <ellipse cx="37.5" cy="52" rx="7.5" ry="7.5" fill="#FFF0E8" />
                    <path d="M31 52.5 Q37.5 56 44 52.5" fill="none" stroke="#3B1D2A" strokeWidth="1.7" strokeLinecap="round" />
                    <ellipse cx="62.5" cy="52" rx="7.5" ry="7.5" fill="#FFF0E8" />
                    <path d="M56 52.5 Q62.5 56 69 52.5" fill="none" stroke="#3B1D2A" strokeWidth="1.7" strokeLinecap="round" />
                  </g>
                )}

                {/* Surprised 'O' Mouth during Drag or Yawn */}
                {(state === 'drag' || state === 'yawn') && (
                  <g>
                    <ellipse cx="50" cy="65.5" rx="9" ry="4" fill="#FFF0E8" />
                    <ellipse
                      cx="50"
                      cy="65.5"
                      rx={state === 'yawn' ? 3.2 : 2.6}
                      ry={state === 'yawn' ? 3.8 : 3.2}
                      fill="#FB7185"
                      stroke="#9F1239"
                      strokeWidth="0.9"
                    />
                  </g>
                )}
              </svg>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
