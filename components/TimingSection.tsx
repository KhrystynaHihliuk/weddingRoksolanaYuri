import React, { useEffect, useMemo, useRef, useState } from "react";

const events = [
  { time: "15:30", title: "Збір гостей", img: "/photos/timing1.jpg" },
  { time: "16:00", title: "Церемонія", img: "/photos/timing2.png" },
  { time: "17:00", title: "Банкет", img: "/photos/timing3.png" },
];

const TimingSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const hasPlayedRef = useRef(false);

  const [play, setPlay] = useState(false);
  const [runKey, setRunKey] = useState(0);

  // ✅ 1 раз на проді, у деві — кожен рефреш
  const isDev = useMemo(() => {
    try {
      // @ts-ignore
      return Boolean(import.meta?.env?.DEV) || process.env.NODE_ENV !== "production";
    } catch {
      return false;
    }
  }, []);
  const ONCE_KEY = useMemo(() => "timing_anim_played_v1", []);

  // таймінги (плавно і по черзі) — як в тебе було
  const tBase = 140;
  const tTitleDelay = tBase;
  const tTitleDur = 1050;

  const tLineDelay = tTitleDelay + 520;
  const tLineDur = 1200;

  const tFirstItemDelay = tLineDelay + 280;
  const itemStagger = 360;
  const itemDur = 1100;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const already = !isDev && localStorage.getItem(ONCE_KEY) === "1";
    if (already) {
      setPlay(true);
      return;
    }

    const startOnce = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;

      if (!isDev) localStorage.setItem(ONCE_KEY, "1");

      setRunKey((k) => k + 1);
      setPlay(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setPlay(true));
      });
    };

    const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            startOnce();
            io.disconnect();
          }
        },
        { threshold: 0.32, rootMargin: "-18% 0px -18% 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [isDev, ONCE_KEY]);

  const blockStyle = play ? "timS-play" : "timS-hidden";

  // helper: щоб не було warning про animation shorthand
  const anim = (
      name: string | "none",
      durMs: number,
      delayMs: number,
      timing = "cubic-bezier(.16,1,.3,1)"
  ): React.CSSProperties => ({
    animationName: name,
    animationDuration: `${durMs}ms`,
    animationTimingFunction: timing,
    animationFillMode: "both",
    animationDelay: `${delayMs}ms`,
  });

  return (
      <section ref={sectionRef} className="py-20 px-6 bg-white text-blue-wedding overflow-hidden">
        <style>{`
        /* ✅ тільки ця секція: timS- */

        @keyframes timS-up {
          0%   { opacity: 0; transform: translateY(26px); filter: blur(10px); }
          60%  { opacity: 1; transform: translateY(2px);  filter: blur(2px); }
          100% { opacity: 1; transform: translateY(0);    filter: blur(0); }
        }

        @keyframes timS-sideL {
          0%   { opacity: 0; transform: translateX(-44px) translateY(10px); filter: blur(12px); }
          70%  { opacity: 1; transform: translateX(2px) translateY(-2px);   filter: blur(0); }
          100% { opacity: 1; transform: translateX(0) translateY(0); }
        }

        @keyframes timS-sideR {
          0%   { opacity: 0; transform: translateX(44px) translateY(10px); filter: blur(12px); }
          70%  { opacity: 1; transform: translateX(-2px) translateY(-2px); filter: blur(0); }
          100% { opacity: 1; transform: translateX(0) translateY(0); }
        }

        @keyframes timS-line {
          0%   { opacity: 0; transform: scaleY(0); }
          100% { opacity: 1; transform: scaleY(1); }
        }

        @keyframes timS-dot {
          0%   { opacity: 0; transform: scale(0.6); }
          70%  { opacity: 1; transform: scale(1.08); }
          100% { opacity: 1; transform: scale(1); }
        }

        @keyframes timS-ken {
          0%   { transform: scale(1.02); }
          100% { transform: scale(1.10); }
        }

        .timS-hidden { opacity: 0; transform: translateY(20px); filter: blur(10px); }
        .timS-play   { will-change: transform, opacity, filter; }

        /* ✅ MOBILE: класичний таймлайн зліва */
        @media (max-width: 767px){
          .timS-track{
            position: relative;
            padding-left: 46px; /* місце під лінію + крапку */
          }

          .timS-vline{
            left: 22px !important;
            transform: none !important;
            opacity: .18;
          }

          .timS-row{
            flex-direction: row !important;
            align-items: flex-start !important;
            justify-content: flex-start !important;
            gap: 16px !important;
          }

          .timS-dotWrap{
            left: 22px !important;
            transform: translateX(-50%) !important;
            top: calc(var(--ps) / 2) !important;  /* крапка на рівні центру фото */
          }

          .timS-photoCol{
            width: var(--ps);
            flex: 0 0 var(--ps);
            display: flex;
            justify-content: flex-start;
          }

          .timS-textCol{
            flex: 1;
            text-align: left !important;
            padding-top: 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .timS-hidden { opacity: 1 !important; transform: none !important; filter: none !important; }
        }
      `}</style>

        <div className="max-w-4xl mx-auto">
          {/* TITLE */}
          <h2
              key={`timS-title-${runKey}`}
              className={`text-4xl md:text-5xl mb-10 md:mb-16 text-center serif uppercase tracking-widest ${blockStyle}`}
              style={play ? anim("timS-up", tTitleDur, tTitleDelay) : anim("none", 0, 0)}
          >
            Таймінг
          </h2>

          <div className="relative">
            {/* VERTICAL LINE */}
            <div
                key={`timS-line-${runKey}`}
                className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-slate-200 origin-top pointer-events-none timS-vline"
                style={
                  play
                      ? {
                        ...anim("timS-line", tLineDur, tLineDelay),
                        opacity: undefined,
                      }
                      : { opacity: 0 }
                }
            />

            {/* TRACK (важливо для мобілки) */}
            <div className="space-y-14 md:space-y-16 timS-track">
              {events.map((event, idx) => {
                const isOdd = idx % 2 !== 0;
                const delay = tFirstItemDelay + idx * itemStagger;

                // розмір фото для мобілки (узгоджений з w-44/h-44)
                const photoSize = 176; // 44 * 4

                return (
                    <div
                        key={`timS-row-${runKey}-${idx}`}
                        className={`relative flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10 timS-row ${
                            isOdd ? "md:flex-row-reverse" : ""
                        }`}
                        style={{ ["--ps" as any]: `${photoSize}px` } as React.CSSProperties}
                    >
                      {/* DOT */}
                      <div className="absolute left-1/2 -translate-x-1/2 top-2 md:top-1 timS-dotWrap">
                        <div
                            className="w-3 h-3 rounded-full bg-blue-wedding shadow ring-4 ring-white"
                            style={play ? anim("timS-dot", 700, delay + 220) : { opacity: 0 }}
                        />
                      </div>

                      {/* PHOTO */}
                      <div className="w-full md:w-1/2 flex justify-center pt-3 md:pt-0 timS-photoCol">
                        <div
                            className={`relative ${blockStyle}`}
                            style={
                              play
                                  ? {
                                    ...(isOdd
                                        ? anim("timS-sideR", itemDur, delay)
                                        : anim("timS-sideL", itemDur, delay)),
                                  }
                                  : anim("none", 0, 0)
                            }
                        >
                          <div className="relative w-44 h-44 sm:w-48 sm:h-48 md:w-52 md:h-52 rounded-full overflow-hidden shadow-lg">
                            <img
                                src={event.img}
                                alt={event.title}
                                className="w-full h-full object-cover"
                                style={
                                  play
                                      ? {
                                        ...anim("timS-ken", 7500, delay + 260, "ease-in-out"),
                                      }
                                      : undefined
                                }
                            />
                            <div className="absolute inset-0 bg-black/5" />
                          </div>
                        </div>
                      </div>

                      {/* TEXT */}
                      <div
                          className={`w-full md:w-1/2 text-center md:text-left timS-textCol ${blockStyle}`}
                          style={play ? anim("timS-up", itemDur, delay + 260) : anim("none", 0, 0)}
                      >
                        <p className="text-3xl md:text-4xl font-medium mb-1 serif">{event.time}</p>
                        <h3 className="text-xl md:text-2xl font-light italic">{event.title}</h3>
                      </div>
                    </div>
                );
              })}
            </div>
          </div>

          <div className="h-2" />
        </div>
      </section>
  );
};

export default TimingSection;
