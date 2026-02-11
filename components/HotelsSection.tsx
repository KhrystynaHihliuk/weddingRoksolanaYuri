import React, { useEffect, useMemo, useRef, useState } from "react";

const hotels = [
  {
    name: "Hotel Globus",
    url: "https://www.booking.com/Share-H561iN",
    img: "/photos/hotel1.png",
    maps: "https://www.google.com/maps/search/?api=1&query=Hotel%20Globus%20Prague",
    marker: { left: "30%", top: "58%" },
  },
  {
    name: "Boat Hotel Matylda",
    url: "https://www.booking.com/Share-Ip5PII",
    img: "/photos/hotel2.png",
    maps: "https://www.google.com/maps/search/?api=1&query=Boat%20Hotel%20Matylda%20Prague",
    marker: { left: "52%", top: "55%" },
  },
  {
    name: "Hotel Assenzio Prague",
    url: "https://www.booking.com/Share-YPGpEDw",
    img: "/photos/hotel03.png",
    maps: "https://www.google.com/maps/search/?api=1&query=Hotel%20Assenzio%20Prague",
    marker: { left: "68%", top: "47%" },
  },
];

const HotelsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const startedRef = useRef(false);

  const [play, setPlay] = useState(false);
  const [runKey, setRunKey] = useState(0);

  // ✅ dev: кожен рефреш; prod: 1 раз (але окремо для моб/десктоп)
  const isDev = useMemo(() => {
    try {
      // @ts-ignore
      return Boolean(import.meta?.env?.DEV) || process.env.NODE_ENV !== "production";
    } catch {
      return false;
    }
  }, []);

  const viewportKey = useMemo(() => {
    if (typeof window === "undefined") return "d";
    return window.matchMedia("(max-width: 767px)").matches ? "m" : "d";
  }, []);

  // ✅ нова версія ключа (щоб скинути старі “played”)
  const ONCE_KEY = useMemo(() => `hotels_anim_played_v2_${viewportKey}`, [viewportKey]);

  // таймінги (як було)
  const tBase = 140;

  const tTitleDelay = tBase;
  const tTitleDur = 1050;

  const tTextDelay = tTitleDelay + 420;
  const tTextDur = 980;

  const tMapDelay = tTextDelay + 560;
  const tMapDur = 1350;

  const tMarkersDelay = tMapDelay + 520;
  const markerStagger = 160;

  const tCardsDelay = tMarkersDelay + hotels.length * markerStagger + 520;
  const cardStagger = 180;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    // ✅ якщо в проді вже було — показуємо статично
    const shouldBeStatic = !isDev && localStorage.getItem(ONCE_KEY) === "1";
    if (shouldBeStatic) {
      setPlay(true);
      return;
    }

    const startOnce = () => {
      if (startedRef.current) return;
      startedRef.current = true;

      if (!isDev) localStorage.setItem(ONCE_KEY, "1");

      setRunKey((k) => k + 1);

      // гарантований рестарт CSS-анімацій
      setPlay(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setPlay(true));
      });
    };

    const checkInitial = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;

      // “достатньо видно”, щоб стартануло (мобілка чутливіша)
      const topOk = rect.top < vh * 0.78;
      const bottomOk = rect.bottom > vh * 0.22;
      if (topOk && bottomOk) startOnce();
    };

    // ✅ старт, якщо вже видно при завантаженні/перерисовці
    checkInitial();
    window.addEventListener("load", checkInitial);

    const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            startOnce();
            io.disconnect();
          }
        },
        viewportKey === "m"
            ? { threshold: 0.14, rootMargin: "-8% 0px -30% 0px" }   // ✅ мобільний тригер
            : { threshold: 0.35, rootMargin: "-18% 0px -18% 0px" }  // ✅ десктоп як було
    );

    io.observe(el);

    return () => {
      window.removeEventListener("load", checkInitial);
      io.disconnect();
    };
  }, [isDev, ONCE_KEY, viewportKey]);

  const blockStyle = play ? "hotS-play" : "hotS-hidden";

  return (
      <section ref={sectionRef} className="py-24 px-6 bg-white text-blue-wedding overflow-hidden">
        <style>{`
        /* ✅ ТІЛЬКИ для HotelsSection — префікс hotS- */

        @keyframes hotS-up {
          0%   { opacity: 0; transform: translateY(26px); filter: blur(10px); }
          60%  { opacity: 1; transform: translateY(2px);  filter: blur(2px); }
          100% { opacity: 1; transform: translateY(0);    filter: blur(0); }
        }

        @keyframes hotS-sideIn {
          0%   { opacity: 0; transform: translateX(56px) translateY(10px) scale(0.985); filter: blur(14px); }
          70%  { opacity: 1; transform: translateX(-2px) translateY(-2px) scale(1.01);  filter: blur(0); }
          100% { opacity: 1; transform: translateX(0) translateY(0) scale(1); }
        }

        @keyframes hotS-cardIn {
          0%   { opacity: 0; transform: translateY(34px) scale(0.965); filter: blur(12px); }
          70%  { opacity: 1; transform: translateY(-2px) scale(1.01);  filter: blur(0); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes hotS-pop {
          0%   { opacity: 0; transform: translateY(10px) scale(0.85); filter: blur(10px); }
          70%  { opacity: 1; transform: translateY(-1px) scale(1.04); filter: blur(0); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes hotS-pulse {
          0%,100% { transform: scale(1); }
          50%     { transform: scale(1.08); }
        }

        .hotS-hidden { opacity: 0; transform: translateY(22px); filter: blur(10px); }
        .hotS-play   { will-change: transform, opacity, filter; }

        .hotS-markerDot {
          animation: hotS-pulse 2.2s ease-in-out infinite;
        }
      `}</style>

        <div className="max-w-6xl mx-auto">
          <h2
              key={`hotS-t-${runKey}`}
              className={`text-4xl md:text-6xl mb-8 text-center serif uppercase tracking-widest ${blockStyle}`}
              style={{
                animation: play ? `hotS-up ${tTitleDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                animationDelay: play ? `${tTitleDelay}ms` : "0ms",
              }}
          >
            Готелі
          </h2>

          <p
              key={`hotS-p-${runKey}`}
              className={`text-center text-lg md:text-xl font-light mb-16 max-w-3xl mx-auto leading-relaxed ${blockStyle}`}
              style={{
                animation: play ? `hotS-up ${tTextDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                animationDelay: play ? `${tTextDelay}ms` : "0ms",
              }}
          >
            Ми знаємо, що подорож в інше місто потребує планування, тому з радістю ділимося кількома
            готелями, які можуть бути зручними для вашого перебування.
          </p>

          {/* Map with markers */}
          <div
              key={`hotS-map-${runKey}`}
              className={`w-full h-80 bg-slate-100 rounded-3xl mb-16 overflow-hidden relative shadow-inner border border-slate-200 ${blockStyle}`}
              style={{
                animation: play ? `hotS-sideIn ${tMapDur}ms cubic-bezier(.16,1,.3,1) both` : "none",
                animationDelay: play ? `${tMapDelay}ms` : "0ms",
              }}
          >
            <iframe
                src="https://www.google.com/maps?q=Prague%20hotels&output=embed"
                className="w-full h-full grayscale opacity-70"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
            />

            {/* Clickable markers overlay */}
            <div className="absolute inset-0">
              {hotels.map((hotel, idx) => (
                  <a
                      key={`hotS-m-${runKey}-${idx}`}
                      href={hotel.maps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto group"
                      style={{
                        left: hotel.marker.left,
                        top: hotel.marker.top,
                        opacity: play ? 1 : 0,
                        animation: play ? `hotS-pop 900ms cubic-bezier(.16,1,.3,1) both` : "none",
                        animationDelay: play ? `${tMarkersDelay + idx * markerStagger}ms` : "0ms",
                      }}
                      title={hotel.name}
                  >
                    <div className="w-4 h-4 rounded-full bg-blue-wedding shadow-lg ring-4 ring-white/70 transition-transform duration-300 group-hover:scale-125 hotS-markerDot" />
                    <div className="mt-2 bg-white/90 px-3 py-1 rounded-full text-xs tracking-widest shadow border border-blue-wedding/20 whitespace-nowrap opacity-0 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                      {hotel.name}
                    </div>
                  </a>
              ))}

              {/* label */}
              <div
                  className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none"
                  style={{
                    opacity: play ? 1 : 0,
                    animation: play ? `hotS-up 900ms cubic-bezier(.16,1,.3,1) both` : "none",
                    animationDelay: play ? `${tMarkersDelay + hotels.length * markerStagger + 220}ms` : "0ms",
                  }}
              >
                <div className="bg-white/90 px-6 py-3 rounded-full shadow-lg border border-blue-wedding/20">
                  <span className="text-sm uppercase tracking-widest">Мапа готелів у Празі</span>
                </div>
              </div>
            </div>
          </div>

          {/* Hotel cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {hotels.map((hotel, idx) => (
                <div
                    key={`hotS-card-${runKey}-${idx}`}
                    className={`group bg-milky rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 ${blockStyle}`}
                    style={{
                      animation: play ? `hotS-cardIn 1100ms cubic-bezier(.16,1,.3,1) both` : "none",
                      animationDelay: play ? `${tCardsDelay + idx * cardStagger}ms` : "0ms",
                    }}
                >
                  <div className="h-56 overflow-hidden">
                    <img
                        src={hotel.img}
                        alt={hotel.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>

                  <div className="p-6 text-center">
                    <h3 className="text-xl font-medium mb-6 serif">{hotel.name}</h3>

                    <div className="flex items-center justify-center gap-3">
                      <a
                          href={hotel.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block px-8 py-2 border border-blue-wedding text-blue-wedding text-xs uppercase tracking-widest hover:bg-blue-wedding hover:text-white transition-colors rounded-full"
                      >
                        Забронювати
                      </a>

                      <a
                          href={hotel.maps}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block px-6 py-2 border border-blue-wedding/40 text-blue-wedding text-xs uppercase tracking-widest hover:bg-blue-wedding/10 transition-colors rounded-full"
                      >
                        На мапі
                      </a>
                    </div>
                  </div>
                </div>
            ))}
          </div>
        </div>
      </section>
  );
};

export default HotelsSection;
