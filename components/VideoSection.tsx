import React, { useEffect, useMemo, useRef, useState } from "react";

const VideoSection: React.FC = () => {
    const poster = "/photos/CoupleMainPhoto.jpg";

    // ===== local anim: only this section =====
    const sectionRef = useRef<HTMLElement | null>(null);
    const hasPlayedRef = useRef(false);

    const [play, setPlay] = useState(false);
    const [runKey, setRunKey] = useState(0);

    const isDev = useMemo(() => {
        try {
            // @ts-ignore
            return Boolean(import.meta?.env?.DEV) || process.env.NODE_ENV !== "production";
        } catch {
            return false;
        }
    }, []);

    const ONCE_KEY = useMemo(() => "video_anim_played_v1", []);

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
            { threshold: 0.28, rootMargin: "-18% 0px -18% 0px" }
        );

        io.observe(el);
        return () => io.disconnect();
    }, [isDev, ONCE_KEY]);

    const blockStyle = play ? "vidS-play" : "vidS-hidden";

    // timings (smooth + visible)
    const tBase = 140;
    const tTitleDelay = tBase;
    const tCardDelay = tTitleDelay + 420;
    const tNamesDelay = tCardDelay + 520;

    return (
        <section
            ref={sectionRef}
            className="relative min-h-[700px] w-full overflow-hidden flex items-center justify-center py-16"
        >
            <style>{`
        /* ✅ only VideoSection: vidS- */

        @keyframes vidS-up {
          0%   { opacity: 0; transform: translateY(26px); filter: blur(12px); }
          65%  { opacity: 1; transform: translateY(2px);  filter: blur(2px); }
          100% { opacity: 1; transform: translateY(0);    filter: blur(0); }
        }

        @keyframes vidS-popCard {
          0%   { opacity: 0; transform: translateY(28px) scale(.965); filter: blur(14px); }
          70%  { opacity: 1; transform: translateY(-2px) scale(1.01); filter: blur(0); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes vidS-fade {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }

        .vidS-hidden { opacity: 0; transform: translateY(18px); filter: blur(12px); }
        .vidS-play { will-change: transform, opacity, filter; }

        @media (prefers-reduced-motion: reduce) {
          .vidS-hidden { opacity: 1 !important; transform: none !important; filter: none !important; }
        }
      `}</style>

            {/* Background like Intro (blurred photo) */}
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage: `url('${poster}')`,
                    filter: "blur(26px) brightness(0.9) saturate(1.1)",
                    transform: "scale(1.2)",
                }}
            />
            <div className="absolute inset-0 bg-white/10" />
            <div className="absolute inset-0 [background:radial-gradient(circle_at_center,rgba(255,255,255,0.18)_0%,rgba(0,0,0,0.30)_75%)]" />

            {/* Portrait “stage” */}
            <div className="relative z-10 w-[min(92vw,520px)] h-[min(92vh,720px)]">
                <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl">
                    <video
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover opacity-50"
                        poster={poster}
                    >
                        <source
                            src="https://assets.mixkit.co/videos/preview/mixkit-wedding-rings-on-a-table-3011-large.mp4"
                            type="video/mp4"
                        />
                    </video>

                    <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/15 to-black/55" />
                    <div className="absolute inset-0 [background:radial-gradient(circle_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.55)_78%)]" />

                    {/* TEXT */}
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative z-20 text-center text-white px-4">
                            {/* Title */}
                            <h2
                                key={`vidS-title-${runKey}`}
                                className={`text-6xl md:text-8xl mb-8 serif italic ${blockStyle}`}
                                style={play ? anim("vidS-up", 1100, tTitleDelay) : undefined}
                            >
                                Святкуйте з нами!
                            </h2>

                            {/* Card */}
                            <div
                                key={`vidS-card-${runKey}`}
                                className={`bg-white/10 backdrop-blur-sm border border-white/20 p-8 rounded-2xl max-w-xl mx-auto ${blockStyle}`}
                                style={play ? anim("vidS-popCard", 1150, tCardDelay) : undefined}
                            >
                                <p
                                    className={`${play ? "vidS-play" : "vidS-hidden"} text-xl md:text-2xl font-light tracking-[0.1em] mb-4`}
                                    style={play ? anim("vidS-up", 900, tCardDelay + 140) : undefined}
                                >
                                    Будь-ласка просимо відгукнутися до
                                </p>
                                <p
                                    className={`${play ? "vidS-play" : "vidS-hidden"} text-3xl md:text-5xl font-medium serif mb-0`}
                                    style={play ? anim("vidS-up", 900, tCardDelay + 260) : undefined}
                                >
                                    10.07.2026
                                </p>
                            </div>

                            {/* Names */}
                            <div
                                key={`vidS-names-${runKey}`}
                                className={`mt-16 text-3xl font-light serif uppercase tracking-[0.4em] ${blockStyle}`}
                                style={play ? anim("vidS-up", 1050, tNamesDelay) : undefined}
                            >
                                Роксолана & Юрій
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default VideoSection;
