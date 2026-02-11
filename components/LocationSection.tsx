import React, { useEffect, useMemo, useRef, useState } from "react";

const LocationSection: React.FC = () => {
  const address = "Gregorova 2298/8, Prague, Czech Republic";
  const restaurantName = "Vivant Hall";

  const sectionRef = useRef<HTMLElement | null>(null);
  const hasPlayedRef = useRef(false);

  const [play, setPlay] = useState(false);
  const [runKey, setRunKey] = useState(0);

  // таймінги (повільно + по черзі) — НЕ міняю
  const tTitleDelay = 120;
  const tTitleDur = 1050;

  const tTextDelay = tTitleDelay + 420;
  const tTextDur = 980;

  const tPhotoDelay = tTextDelay + 560;
  const tPhotoDur = 1350;

  const tAddrDelay = tPhotoDelay + 620;
  const tAddrDur = 900;

  const tBtnDelay = tAddrDelay + 380;
  const tBtnDur = 850;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const start = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;

      setRunKey((k) => k + 1);

      // false -> true через 2 rAF, щоб CSS анімації гарантовано стартанули
      setPlay(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setPlay(true));
      });
    };

    const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            start();
            io.disconnect(); // ✅ 1 раз і все
          }
        },
        {
          threshold: 0.35,
          rootMargin: "-18% 0px -18% 0px",
        }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  const blockStyle = useMemo(() => (play ? "locS-play" : "locS-hidden"), [play]);

  return (
      <section ref={sectionRef} className="py-20 px-6 bg-slate-50 text-blue-wedding overflow-hidden">
        <style>{`
        /* ✅ УСЕ тільки для LocationSection: префікс locS- */

        @keyframes locS-up {
          0%   { opacity: 0; transform: translateY(26px); filter: blur(10px); }
          60%  { opacity: 1; transform: translateY(2px);  filter: blur(2px); }
          100% { opacity: 1; transform: translateY(0);    filter: blur(0); }
        }

        /* ✅ ФОТО: заїзд ЗБОКУ (як ти хотіла) */
        @keyframes locS-sideIn {
          0%   { opacity: 0; transform: translateX(-56px) translateY(18px) scale(0.97); filter: blur(14px); }
          70%  { opacity: 1; transform: translateX(-2px) translateY(-2px) scale(1.01); filter: blur(0); }
          100% { opacity: 1; transform: translateX(0) translateY(0) scale(1); }
        }

        /* повільний “оживляючий” zoom фото */
        @keyframes locS-ken {
          0%   { transform: scale(1.02); }
          100% { transform: scale(1.10); }
        }

        /* легкий shine один раз */
        @keyframes locS-shine {
          0%   { opacity: 0; transform: translateX(-25%) skewX(-12deg); }
          30%  { opacity: .22; }
          100% { opacity: 0; transform: translateX(125%) skewX(-12deg); }
        }

        .locS-hidden { opacity: 0; transform: translateY(22px); filter: blur(10px); }
        .locS-play   { will-change: transform, opacity, filter; }
      `}</style>

        <div className="max-w-4xl mx-auto text-center">
          {/* title */}
          <h2
              key={`locS-t-${runKey}`}
              className={`text-4xl md:text-5xl mb-6 serif uppercase tracking-widest ${blockStyle}`}
              style={{
                animation: play ? `locS-up ${tTitleDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                animationDelay: play ? `${tTitleDelay}ms` : "0ms",
              }}
          >
            Локація
          </h2>

          {/* text */}
          <p
              key={`locS-p-${runKey}`}
              className={`text-lg md:text-2xl font-light mb-12 max-w-2xl mx-auto ${blockStyle}`}
              style={{
                animation: play ? `locS-up ${tTextDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                animationDelay: play ? `${tTextDelay}ms` : "0ms",
              }}
          >
            Святкування проходитиме в ресторані{" "}
            <span className="font-medium italic">{restaurantName}</span> в місті Прага, Чехія!
          </p>

          {/* photo card */}
          <div
              key={`locS-card-${runKey}`}
              className={`relative mb-10 group overflow-hidden rounded-2xl shadow-xl ${blockStyle}`}
              style={{
                /* ✅ ТУТ замінено на sideIn */
                animation: play ? `locS-sideIn ${tPhotoDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                animationDelay: play ? `${tPhotoDelay}ms` : "0ms",
              }}
          >
            <img
                /* ✅ правильний шлях без public */
                src="../photos/RestaurantPhoto.png"
                alt="Vivant Hall Location"
                className="w-full h-[450px] object-cover transition-transform duration-500 group-hover:scale-105"
                style={{
                  animation: play ? `locS-ken 7s ease-in-out ${tPhotoDelay + 220}ms both` : "none",
                  willChange: "transform",
                }}
            />
            <div className="absolute inset-0 bg-black/10" />

            {/* shine */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                      "linear-gradient(120deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.35) 45%, rgba(255,255,255,0) 70%)",
                  animation: play ? `locS-shine 1200ms ease ${tPhotoDelay + 720}ms both` : "none",
                  mixBlendMode: "soft-light",
                }}
            />
          </div>

          {/* address + button */}
          <div className="mb-10">
            <p
                key={`locS-a1-${runKey}`}
                className={`text-lg font-light mb-2 ${blockStyle}`}
                style={{
                  animation: play ? `locS-up ${tAddrDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                  animationDelay: play ? `${tAddrDelay}ms` : "0ms",
                }}
            >
              Адреса:
            </p>

            <p
                key={`locS-a2-${runKey}`}
                className={`text-xl md:text-2xl font-medium mb-8 ${blockStyle}`}
                style={{
                  animation: play ? `locS-up ${tAddrDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                  animationDelay: play ? `${tAddrDelay + 120}ms` : "0ms",
                }}
            >
              {address}
            </p>

            <a
                key={`locS-btn-${runKey}`}
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-block px-12 py-5 border border-blue-wedding text-blue-wedding hover:bg-blue-wedding hover:text-white transition-colors duration-300 rounded-full uppercase tracking-widest text-sm ${blockStyle}`}
                style={{
                  animation: play ? `locS-up ${tBtnDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                  animationDelay: play ? `${tBtnDelay}ms` : "0ms",
                }}
            >
              Переглянути на мапі
            </a>
          </div>
        </div>
      </section>
  );
};

export default LocationSection;
