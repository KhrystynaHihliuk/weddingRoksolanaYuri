import React, { useEffect, useMemo, useRef, useState } from "react";

const WelcomeSection: React.FC = () => {
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), []);
  const startDay = 5;
  const blanks = useMemo(() => Array.from({ length: startDay }, (_, i) => i), []);

  const lines = useMemo(
      () => [
        "У цьому році є день, який має для нас особливе значення.",
        "Ми хочемо наповнити його теплом, любов’ю",
        "та присутністю дорогих нашому серцю людей.",
        "З великим задоволенням запрошуємо вас",
        "розділити цей важливий момент разом з нами!",
      ],
      []
  );

  const sectionRef = useRef<HTMLElement | null>(null);

  // ✅ prod: 1 раз за сесію, dev: кожен refresh
  const IS_DEV =
      typeof import.meta !== "undefined" &&
      (import.meta as any).env &&
      (import.meta as any).env.DEV === true;

  const ONCE_KEY = "welcome_anim_v1";

  const [play, setPlay] = useState(() => {
    if (typeof window === "undefined") return false;
    if (IS_DEV) return false; // ✅ в dev завжди стартує
    return sessionStorage.getItem(ONCE_KEY) === "1";
  });

  const [runKey, setRunKey] = useState(0);

  const isDesktop = useMemo(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia("(min-width: 768px)").matches;
  }, []);

  // ✅ ТАЙМІНГИ (як у тебе)
  const base = isDesktop ? 140 : 220;
  const titleDur = isDesktop ? 900 : 1050;
  const lineStagger = isDesktop ? 130 : 180;
  const cardDelay = isDesktop ? 520 : 650;
  const weekdayStagger = isDesktop ? 60 : 80;
  const cellStagger = isDesktop ? 26 : 34;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    // ✅ dev: кожен refresh (навіть якщо щось лишилось в storage)
    if (IS_DEV) {
      try {
        sessionStorage.removeItem(ONCE_KEY);
      } catch {}
    } else {
      // ✅ prod: якщо вже було — показуємо все без анімації
      if (sessionStorage.getItem(ONCE_KEY) === "1") {
        setPlay(true);
        return;
      }
    }

    let started = false;

    const start = () => {
      if (started) return;
      started = true;

      // ✅ тільки в prod фіксуємо “played”
      if (!IS_DEV) {
        try {
          sessionStorage.setItem(ONCE_KEY, "1");
        } catch {}
      }

      setRunKey((k) => k + 1);

      // перезапуск CSS анімацій
      setPlay(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setPlay(true));
      });
    };

    const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            start();
            io.disconnect(); // ✅ не слухаємо далі
          }
        },
        { threshold: 0.35, rootMargin: "-20% 0px -20% 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [IS_DEV]);

  // Delay plan (як у тебе)
  const titleDelay = base;
  const firstLineDelay = titleDelay + (isDesktop ? 260 : 340);
  const textEndDelay = firstLineDelay + lines.length * lineStagger;
  const cardStartDelay = textEndDelay + cardDelay;
  const weekdaysStartDelay = cardStartDelay + (isDesktop ? 220 : 280);
  const cellsStartDelay =
      weekdaysStartDelay + 7 * weekdayStagger + (isDesktop ? 120 : 160);

  return (
      <section
          ref={sectionRef}
          className="py-24 px-6 bg-milky text-blue-wedding overflow-hidden"
      >
        <style>{`
        @keyframes wsUp {
          0%   { opacity: 0; transform: translateY(24px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        @keyframes wsCard {
          0%   { opacity: 0; transform: translateY(34px) scale(0.94); }
          70%  { opacity: 1; transform: translateY(-2px) scale(1.01); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes wsCell {
          0%   { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        .ws-hidden { opacity: 0; transform: translateY(22px); }
        .ws-play { will-change: transform, opacity; }
      `}</style>

        <div className="max-w-3xl mx-auto text-center">
          <h2
              key={`t-${runKey}`}
              className={`text-5xl md:text-7xl mb-10 serif ${
                  play ? "ws-play" : "ws-hidden"
              }`}
              style={{
                animation: play
                    ? `wsUp ${titleDur}ms cubic-bezier(.16,1,.3,1) both`
                    : "none",
                animationDelay: play ? `${titleDelay}ms` : "0ms",
              }}
          >
            Дорогі гості!
          </h2>

          <div className="text-lg md:text-2xl font-light leading-relaxed mb-16 space-y-4">
            {lines.map((txt, i) => (
                <p
                    key={`l-${runKey}-${i}`}
                    className={play ? "ws-play" : "ws-hidden"}
                    style={{
                      animation: play
                          ? `wsUp 900ms cubic-bezier(.16,1,.3,1) both`
                          : "none",
                      animationDelay: play
                          ? `${firstLineDelay + i * lineStagger}ms`
                          : "0ms",
                    }}
                >
                  {txt}
                </p>
            ))}
          </div>

          <div
              key={`c-${runKey}`}
              className={`mt-16 bg-white p-8 rounded-2xl shadow-sm border border-slate-100 max-w-md mx-auto ${
                  play ? "ws-play" : "ws-hidden"
              }`}
              style={{
                animation: play
                    ? `wsCard 1100ms cubic-bezier(.16,1,.3,1) both`
                    : "none",
                animationDelay: play ? `${cardStartDelay}ms` : "0ms",
              }}
          >
            <h3 className="text-2xl mb-6 serif uppercase tracking-widest">
              Серпень 2026
            </h3>

            <div className="grid grid-cols-7 gap-2 text-sm md:text-base">
              {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"].map((d, i) => (
                  <div
                      key={`wd-${runKey}-${d}`}
                      className={`${play ? "ws-play" : "ws-hidden"} font-semibold mb-2`}
                      style={{
                        animation: play
                            ? `wsCell 520ms cubic-bezier(.16,1,.3,1) both`
                            : "none",
                        animationDelay: play
                            ? `${weekdaysStartDelay + i * weekdayStagger}ms`
                            : "0ms",
                      }}
                  >
                    {d}
                  </div>
              ))}

              {blanks.map((b) => (
                  <div key={`b-${b}`} />
              ))}

              {days.map((day, idx) => (
                  <div
                      key={`d-${runKey}-${day}`}
                      className={`relative py-2 flex items-center justify-center ${
                          day === 13 ? "bg-blue-wedding text-white rounded-full" : ""
                      } ${play ? "ws-play" : "ws-hidden"}`}
                      style={{
                        animation: play
                            ? `wsCell 520ms cubic-bezier(.16,1,.3,1) both`
                            : "none",
                        animationDelay: play
                            ? `${cellsStartDelay + idx * cellStagger}ms`
                            : "0ms",
                      }}
                  >
                    {day}
                  </div>
              ))}
            </div>
          </div>
        </div>
      </section>
  );
};

export default WelcomeSection;
