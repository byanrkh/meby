"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const greetings = [
  { text: "Halo", lang: "id" },
  { text: "Hello", lang: "en" },
  { text: "Bonjour", lang: "fr" },
  { text: "Ciao", lang: "it" },
  { text: "こんにちは", lang: "ja" },
  { text: "안녕하세요", lang: "ko" },
  { text: "Hola", lang: "es" },
  { text: "你好", lang: "zh" },
  { text: "Halo", lang: "id" },
];

const layers = [
  { color: "bg-ink", delay: 0.3 },
  { color: "bg-[#4a4946]", delay: 0.15 },
  { color: "bg-paper", delay: 0 },
];

const storageKey = "meby-intro";

const skipScript = `try{if(sessionStorage.getItem("${storageKey}"))document.documentElement.setAttribute("data-intro-seen","")}catch(e){}`;

export default function IntroScreen() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!visible) return;
    if (document.documentElement.hasAttribute("data-intro-seen")) return;

    const isFirst = index === 0;
    const isLast = index === greetings.length - 1;
    const delay = isFirst || isLast ? 700 : 190;

    const timer = window.setTimeout(() => {
      if (!isLast) {
        setIndex(index + 1);
        return;
      }

      try {
        sessionStorage.setItem(storageKey, "1");
      } catch {}

      setVisible(false);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [index, visible]);

  useEffect(() => {
    if (!visible) return;
    if (document.documentElement.hasAttribute("data-intro-seen")) return;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  return (
    <>
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: skipScript }}
      />
      <AnimatePresence>
        {visible && (
          <motion.div
            key="intro"
            aria-hidden="true"
            className="fixed inset-0 z-50 overflow-hidden in-data-intro-seen:hidden"
          >
            {layers.map((layer, layerIndex) => (
              <motion.div
                key={layer.color}
                className={`absolute inset-0 flex items-center justify-center ${layer.color}`}
                exit={reduceMotion ? { opacity: 0 } : { y: "-100%" }}
                transition={{
                  duration: 0.9,
                  delay: reduceMotion ? 0 : layer.delay,
                  ease: [0.76, 0, 0.24, 1],
                }}
              >
                {layerIndex === layers.length - 1 && (
                  <motion.p
                    key={index}
                    lang={greetings[index].lang}
                    className="text-xl font-light text-ink/65 md:text-6xl"
                    initial={index === 0 ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.12 }}
                  >
                    {greetings[index].text}
                  </motion.p>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
