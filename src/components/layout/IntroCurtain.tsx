import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { getTodayLocalDate } from '../../lib/dates';
import { EASE_OUT } from '../../lib/motion';

const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;

interface IntroCurtainProps {
  onRevealing?: () => void;
}

/**
 * One-time cold-load studio curtain animation inspired by loopsii.com.
 * Runs only on initial mount and unmounts cleanly once lifted.
 */
export function IntroCurtain({ onRevealing }: IntroCurtainProps) {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<'in' | 'lift' | 'done'>(() =>
    reduceMotion ? 'done' : 'in'
  );
  const onRevealingRef = useRef(onRevealing);
  onRevealingRef.current = onRevealing;
  const today = getTodayLocalDate();

  useEffect(() => {
    if (reduceMotion) {
      setPhase('done');
      onRevealingRef.current?.();
      return;
    }

    const liftTimer = window.setTimeout(() => {
      setPhase('lift');
      onRevealingRef.current?.();
    }, 480);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 920);

    return () => {
      window.clearTimeout(liftTimer);
      window.clearTimeout(doneTimer);
    };
  }, [reduceMotion]);

  if (phase === 'done' || reduceMotion) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        key="intro-curtain"
        aria-hidden="true"
        initial={{ transform: 'translateY(0%)' }}
        animate={{
          transform: phase === 'lift' ? 'translateY(-100%)' : 'translateY(0%)',
        }}
        transition={{ duration: 0.42, ease: EASE_IN_OUT }}
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0a0a] text-[#f4f4f2] ${
          phase === 'lift' ? 'pointer-events-none' : ''
        }`}
      >
        <div className="flex flex-col items-center gap-4 px-6">
          <div className="flex items-center gap-3.5 overflow-hidden py-1">
            <motion.span
              initial={{ opacity: 0, transform: 'scale(0.8)' }}
              animate={{ opacity: 1, transform: 'scale(1)' }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="inline-block h-4 w-4 rounded-full bg-[#c4f041]"
            />
            <motion.span
              initial={{
                opacity: 0,
                clipPath: 'inset(0 0 100% 0)',
                transform: 'translateY(14px)',
              }}
              animate={{
                opacity: 1,
                clipPath: 'inset(0 0 0% 0)',
                transform: 'translateY(0px)',
              }}
              transition={{ duration: 0.32, delay: 0.04, ease: EASE_OUT }}
              className="text-[clamp(2rem,5vw,3.25rem)] font-bold tracking-[-0.04em] text-[#f4f4f2]"
            >
              Daybook
            </motion.span>
          </div>

          <motion.div
            initial={{ opacity: 0, transform: 'translateY(8px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            transition={{ duration: 0.26, delay: 0.14, ease: EASE_OUT }}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[0.8125rem] font-medium text-[#c4f041] tabular-nums"
          >
            <span>{today}</span>
          </motion.div>
        </div>

        {/* Crisp acid-lime curtain edge */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-[#c4f041]" />
      </motion.div>
    </AnimatePresence>
  );
}
