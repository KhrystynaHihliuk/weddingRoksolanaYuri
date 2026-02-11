import React, { useEffect, useMemo, useRef, useState } from "react";

const IntroSection: React.FC = () => {
    const img = "/photos/CoupleMainPhoto3.jpg";
    const sectionRef = useRef<HTMLElement | null>(null);

    const fullText = useMemo(() => "Роксолана & Юрій", []);

    const [inView, setInView] = useState(false);
    const [showWedding, setShowWedding] = useState(false);
    const [typedCount, setTypedCount] = useState(0);
    const [animKey, setAnimKey] = useState(0);

    const weddingDelay = 550;
    const typingStartDelay = 650;
    const speedMs = 125;

    const tWeddingRef = useRef<number | null>(null);
    const tTypeStartRef = useRef<number | null>(null);
    const intervalRef = useRef<number | null>(null);

    const clearAllTimers = () => {
        if (tWeddingRef.current) window.clearTimeout(tWeddingRef.current);
        if (tTypeStartRef.current) window.clearTimeout(tTypeStartRef.current);
        if (intervalRef.current) window.clearInterval(intervalRef.current);

        tWeddingRef.current = null;
        tTypeStartRef.current = null;
        intervalRef.current = null;
    };

    const reset = () => {
        clearAllTimers();
        setInView(false);
        setShowWedding(false);
        setTypedCount(0);
    };

    const startSequence = () => {
        clearAllTimers();

        setInView(true);
        setShowWedding(false);
        setTypedCount(0);
        setAnimKey((k) => k + 1);

        tWeddingRef.current = window.setTimeout(() => {
            setShowWedding(true);
        }, weddingDelay);

        tTypeStartRef.current = window.setTimeout(() => {
            setTypedCount(0);

            intervalRef.current = window.setInterval(() => {
                setTypedCount((c) => {
                    if (c >= fullText.length) {
                        if (intervalRef.current) window.clearInterval(intervalRef.current);
                        intervalRef.current = null;
                        return c;
                    }
                    return c + 1;
                });
            }, speedMs);
        }, typingStartDelay);
    };

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        const checkInitial = () => {
            const rect = el.getBoundingClientRect();
            const vh = window.innerHeight || document.documentElement.clientHeight;
            const initiallyVisible = rect.top < vh * 0.6 && rect.bottom > vh * 0.25;
            if (initiallyVisible) startSequence();
        };

        checkInitial();

        const io = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) startSequence();
                else reset();
            },
            {
                threshold: 0.6,
                rootMargin: "-10% 0px -10% 0px",
            }
        );

        io.observe(el);

        const onLoad = () => checkInitial();
        window.addEventListener("load", onLoad);

        return () => {
            window.removeEventListener("load", onLoad);
            io.disconnect();
            clearAllTimers();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fullText]);

    const typed = fullText.slice(0, typedCount);

    const typedParts = useMemo(() => {
        const left = "Роксолана";
        const mid = " & ";
        const right = "Юрій";

        const leftTyped = typed.startsWith(left) ? left : typed;
        const restAfterLeft = typed.slice(leftTyped.length);

        const midTyped = restAfterLeft.startsWith(mid) ? mid : restAfterLeft;
        const rightTyped = typed.slice(leftTyped.length + midTyped.length);

        return { leftTyped, midTyped, rightTyped };
    }, [typed]);

    return (
        <section
            ref={sectionRef}
            className="intro-root relative min-h-screen w-full overflow-hidden flex items-center justify-center"
        >
            <style>{`
        @keyframes introRise {
          0%   { opacity: 0; transform: translateY(22px); filter: blur(10px); }
          60%  { opacity: 1; transform: translateY(2px);  filter: blur(2px); }
          100% { opacity: 1; transform: translateY(0);    filter: blur(0); }
        }

        /* ✅ тільки для інтро, НЕ для всього сайту */
        @media (prefers-reduced-motion: reduce) {
          .intro-root * { animation: none !important; transition: none !important; }
        }
      `}</style>

            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage: `url('${img}')`,
                    filter: "blur(26px) brightness(0.9) saturate(1.1)",
                    transform: "scale(1.2)",
                }}
            />
            <div className="absolute inset-0 bg-white/10" />
            <div className="absolute inset-0 [background:radial-gradient(circle_at_center,rgba(255,255,255,0.18)_0%,rgba(0,0,0,0.30)_75%)]" />

            <div className="relative z-10 w-[min(92vw,520px)] h-[min(92vh,900px)]">
                <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl">
                    <img
                        src={img}
                        alt="Couple"
                        className="w-full h-full object-cover"
                        style={{ objectPosition: "65% 35%" }}
                    />

                    <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/55" />
                    <div className="absolute inset-0 [background:radial-gradient(circle_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.55)_78%)]" />

                    <div className="absolute inset-0 flex flex-col items-center justify-start text-center text-white px-6 pt-10 sm:pt-12 md:pt-16">
                        <p
                            key={`wedding-${animKey}`}
                            className="text-base sm:text-lg md:text-xl tracking-[0.25em] font-light mb-3"
                            style={{
                                opacity: showWedding ? 1 : 0,
                                animation: showWedding
                                    ? "introRise 2000ms cubic-bezier(.16,1,.3,1) both"
                                    : "none",
                            }}
                        >
                            ВЕСІЛЛЯ
                        </p>

                        <h1
                            className="serif font-medium leading-tight mb-3 px-2"
                            style={{
                                fontSize: "clamp(38px, 5.6vw, 59px)",
                                lineHeight: 1.05,
                                opacity: inView ? 1 : 0,
                            }}
                        >
              <span className="inline-flex flex-wrap justify-center max-w-[92vw]">
                <span className="whitespace-nowrap inline-flex">
                  {typedParts.leftTyped.replace(/ /g, "\u00A0")}
                </span>
                <span className="whitespace-nowrap inline-flex">
                  {typedParts.midTyped.replace(/ /g, "\u00A0")}
                </span>
                <span className="whitespace-nowrap inline-flex">
                  {typedParts.rightTyped.replace(/ /g, "\u00A0")}
                </span>
              </span>
                        </h1>

                        <div
                            className="w-20 h-px bg-white/80"
                            style={{
                                opacity: inView ? 1 : 0,
                                transition: "opacity 400ms ease",
                            }}
                        />
                    </div>

                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/90 animate-bounce">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                        </svg>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default IntroSection;
