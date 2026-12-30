"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

type Box = { top: number; left: number; width: number; height: number };

type Morph = {
  id: number;
  slug: string;
  attribute: string;
  src?: string;
  position: string;
  from: Box;
  to?: Box;
};

type Start = (
  slug: string,
  element: HTMLElement,
  position: string,
  attribute?: string,
) => void;

const MorphContext = createContext<Start>(() => {});

export const useMorph = () => useContext(MorphContext);

const ease = [0.65, 0, 0.35, 1] as const;

function boxOf(element: Element): Box {
  const { top, left, width, height } = element.getBoundingClientRect();
  return { top, left, width, height };
}

export default function MorphProvider({ children }: { children: ReactNode }) {
  const [morph, setMorph] = useState<Morph | null>(null);
  const reduceMotion = useReducedMotion();

  const start = useCallback<Start>(
    (slug, element, position, attribute = "data-morph") => {
      if (reduceMotion) return;

      setMorph({
        id: Date.now(),
        slug,
        attribute,
        position,
        src: element.querySelector("img")?.currentSrc,
        from: boxOf(element),
      });
    },
    [reduceMotion],
  );

  const id = morph?.id;
  const slug = morph?.slug;
  const attribute = morph?.attribute;

  // Tunggu foto tujuan muncul dan posisinya sudah diam, baru bergerak.
  useEffect(() => {
    if (!slug) return;

    let frame = 0;
    let previous = "";

    function find() {
      const target = Array.from(
        document.querySelectorAll<HTMLElement>(`[${attribute}="${slug}"]`),
      ).find((element) => element.offsetWidth > 0);

      if (target) {
        if (attribute === "data-morph") {
          target.parentElement?.scrollTo({ left: 0, behavior: "instant" });
        } else {
          target.scrollIntoView({ block: "nearest", behavior: "instant" });
        }
        const to = boxOf(target);
        const current = JSON.stringify(to);

        if (current === previous) {
          setMorph((value) => value && { ...value, to });
          return;
        }

        previous = current;
      }

      frame = requestAnimationFrame(find);
    }

    frame = requestAnimationFrame(find);
    const timeout = window.setTimeout(() => setMorph(null), 3000);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, [id, slug, attribute]);

  return (
    <MorphContext.Provider value={start}>
      {children}
      <AnimatePresence>
        {morph && (
          <motion.div
            key={morph.id}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <motion.div
              className="absolute inset-0 bg-paper"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35 }}
            />
            <motion.div
              className="absolute overflow-hidden bg-wash"
              initial={morph.from}
              animate={morph.to ?? morph.from}
              transition={{ duration: 0.8, ease }}
              onAnimationComplete={() => {
                if (morph.to) setMorph(null);
              }}
            >
              {morph.src && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={morph.src}
                  alt=""
                  className="h-full w-full object-cover"
                  style={{ objectPosition: morph.position }}
                />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MorphContext.Provider>
  );
}
