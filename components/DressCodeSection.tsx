import React, { useEffect, useRef, useState } from "react";

const colors = [
  { name: "Olive", img: "/photos/color1.jpg" },
  { name: "Brown", img: "/photos/color2.jpg" },
  { name: "Dark Brown", img: "/photos/color3.jpg" },
  { name: "Taupe", img: "/photos/color4.jpg" },
  { name: "Champagne", img: "/photos/color5.jpg" },
  { name: "Sage", img: "/photos/color6.jpg" },
  { name: "Dark Green", img: "/photos/color7.jpg" },
];


const DressCodeSection: React.FC = () => {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const [visible, setVisible] = useState(false);
  const hasTriggered = useRef(false);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const trigger = () => {
      if (hasTriggered.current) return;
      hasTriggered.current = true;

      setTimeout(() => {
        setVisible(true);
        setAnimKey((k) => k + 1);
      }, 600);
    };

    const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            trigger();
            io.disconnect();
          }
        },
        {
          threshold: 0.01,
          rootMargin: "-72% 0px -10% 0px",
        }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
      <section className="py-24 px-6 bg-milky text-blue-wedding overflow-hidden">
        <style>{`
        /* ===== Layout base ===== */
        .dc-stack{
          --size: 92px;
          --step: 60px;     /* overlap */
          --gapY: 18px;     /* space between rows */
          position: relative;
          margin-left: auto;
          margin-right: auto;
        }

        @media (min-width: 380px){
          .dc-stack{ --size: 98px; --step: 64px; }
        }

        /* Desktop: 1 row, as before */
        @media (min-width: 768px){
          .dc-stack{ --size: 112px; --step: 74px; --gapY: 0px; }
        }

        /* item base */
        .dc-item{
          position: absolute;
          width: var(--size);
          height: var(--size);
          display: block;
          top: 0;
        }

        /* ===== Mobile: 2 rows 4+3 ===== */
        .dc-stack.dc-mobile-rows{
          height: calc(var(--size) * 2 + var(--gapY));
          width: calc(var(--size) + 3 * var(--step)); /* 4 columns => size + 3 steps */
        }

        /* first 4 items (0..3) */
        .dc-stack.dc-mobile-rows .dc-item[data-row="0"]{
          top: 0;
          left: calc(var(--col) * var(--step));
        }

        /* last 3 items (4..6) — centered under row1 */
        .dc-stack.dc-mobile-rows .dc-item[data-row="1"]{
          top: calc(var(--size) + var(--gapY));
          left: calc((var(--col) + 0.5) * var(--step)); /* shift half-step => centered */
        }

        /* Desktop override: make it one row and classic left calc */
        @media (min-width: 768px){
          .dc-stack.dc-mobile-rows{
            height: var(--size);
            width: calc(var(--size) + (var(--count) - 1) * var(--step));
          }
          .dc-stack.dc-mobile-rows .dc-item{
            top: 0 !important;
            left: calc(var(--i) * var(--step)) !important;
          }
        }

        /* ===== Appear animation (NO BLUR) ===== */
        @keyframes dcSlowRise {
          0%   { opacity: 0; transform: translateY(90px) scale(.92); }
          55%  { opacity: 1; transform: translateY(10px) scale(1.02); }
          78%  {             transform: translateY(-4px) scale(1.00); }
          100% { opacity: 1; transform: translateY(0)    scale(1); }
        }

        .dc-notready .dc-item{
          opacity: 0 !important;
          transform: translateY(90px) scale(.92) !important;
          pointer-events: none;
        }

        .dc-ready .dc-item{
          animation: dcSlowRise 1500ms cubic-bezier(.14,.92,.2,1) both;
          will-change: transform, opacity;
        }

        /* Float after appear */
        @keyframes dcFloaty {
          0%,100% { transform: translateY(0); }
          50%     { transform: translateY(-6px); }
        }
        .dc-ready .dc-float{
          animation: dcFloaty 3.4s ease-in-out infinite;
          animation-delay: 1700ms;
        }

      `}</style>

        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl mb-8 serif uppercase tracking-widest">
            Дрес-код
          </h2>

          <p className="text-lg md:text-2xl font-light mb-16 max-w-3xl mx-auto leading-relaxed">
            Ми будемо дуже вдячні, якщо у своїх образах ви підтримаєте стиль нашого весілля:
          </p>

          <div className="mt-10">
            {/* маячок */}
            <div ref={sentinelRef} className="h-1 w-full" />

            <div className={visible ? "dc-ready" : "dc-notready"}>
              <div
                  className="dc-stack dc-mobile-rows"
                  style={{ ["--count" as any]: colors.length } as React.CSSProperties}
              >
                {colors.map((color, idx) => {
                  // 4 + 3 split
                  const row = idx < 4 ? 0 : 1;
                  const col = idx < 4 ? idx : idx - 4; // 0..2 in second row

                  return (
                      <div
                          key={`${animKey}-${idx}`}
                          className="dc-item"
                          data-row={row}
                          style={{
                            ["--i" as any]: idx,     // for desktop override
                            ["--col" as any]: col,   // for mobile row positioning
                            animationDelay: visible ? `${idx * 320}ms` : "0ms",
                          }}
                      >
                        {/* ✅ no white border, keep look via shadow */}
                        <div className="relative w-full h-full rounded-full overflow-hidden shadow-[0_10px_25px_rgba(0,0,0,0.14)] group dc-float">
                          {/* glow ring */}
                          <div
                              className="pointer-events-none absolute inset-[-10px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                              style={{
                                background:
                                    "radial-gradient(circle, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.15) 45%, rgba(255,255,255,0) 70%)",
                                animation: "dcGlowPulse 1.8s ease-in-out infinite",
                              }}
                          />

                          <img
                              src={color.img}
                              alt={color.name}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-110 group-hover:rotate-[2deg]"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = "none";
                                (e.currentTarget.parentElement as HTMLElement).style.background =
                                    "#f3f3f3";
                              }}
                          />

                          {/* shine */}
                          <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 [background:linear-gradient(120deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.35)_40%,rgba(255,255,255,0)_70%)]" />
                        </div>
                      </div>
                  );
                })}
              </div>

              {/* labels unchanged */}
              <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3">
                {colors.map((c) => (
                    <span
                        key={c.name}
                        className="text-xs md:text-sm uppercase tracking-widest font-light opacity-90"
                    >
                  {c.name}
                </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
  );
};

export default DressCodeSection;
