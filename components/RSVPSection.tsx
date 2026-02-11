import React, { useEffect, useMemo, useRef, useState } from "react";

const SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbyGIQvSmE__V9wDIE1n4eegySYGfuzxRK3F1uXj-vfhVHOtl_siPeSq7kBEZC4Mo9-4pg/exec";

const RSVPSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: "",
    attending: "",
    alcohol: [] as string[],
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string>("");

  const alcoholOptions = ["Віскі", "Горілка", "Самогон", "Вино", "Шампанське", "Пиво"];

  const toggleAlcohol = (option: string) => {
    setFormData((prev) => ({
      ...prev,
      alcohol: prev.alcohol.includes(option)
          ? prev.alcohol.filter((a) => a !== option)
          : [...prev.alcohol, option],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const nameTrimmed = formData.name.trim();
    if (!nameTrimmed) {
      setError("Будь ласка, введіть імʼя та прізвище.");
      return;
    }

    const payload = {
      ...formData,
      name: nameTrimmed,
      alcohol: formData.attending === "Ні." ? [] : formData.alcohol,
    };

    try {
      setIsSending(true);

      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setError("Не вдалося відправити. Спробуйте ще раз.");
    } finally {
      setIsSending(false);
    }
  };

  // =========================
  // ✅ LOCAL ANIMATION (only this section)
  // =========================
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

  const ONCE_KEY = useMemo(() => "rsvp_anim_played_v1", []);

  // helper: без shorthand animation (щоб не було warning)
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
            io.disconnect(); // ✅ only once
          }
        },
        { threshold: 0.28, rootMargin: "-18% 0px -18% 0px" }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [isDev, ONCE_KEY]);

  const blockStyle = play ? "rsvpS-play" : "rsvpS-hidden";

  // timings
  const tBase = 120;
  const tCardDelay = tBase;
  const tCardDur = 1100;

  if (submitted) {
    return (
        <section ref={sectionRef} className="py-20 px-6 bg-slate-50 text-center overflow-hidden">
          <style>{`
          /* ✅ only RSVPSection */
          @keyframes rsvpS-inLeft {
            0%   { opacity: 0; transform: translateX(-44px) translateY(10px) scale(.985); filter: blur(12px); }
            70%  { opacity: 1; transform: translateX(2px) translateY(-2px) scale(1.01); filter: blur(0); }
            100% { opacity: 1; transform: translateX(0) translateY(0) scale(1); }
          }
          .rsvpS-hidden { opacity: 0; transform: translateX(-26px); filter: blur(10px); }
          .rsvpS-play { will-change: transform, opacity, filter; }

          @media (prefers-reduced-motion: reduce) {
            .rsvpS-hidden { opacity: 1 !important; transform: none !important; filter: none !important; }
          }
        `}</style>

          <div
              key={`rsvpS-thx-${runKey}`}
              className={`max-w-xl mx-auto p-12 bg-white rounded-3xl shadow-xl ${blockStyle}`}
              style={play ? anim("rsvpS-inLeft", tCardDur, tCardDelay) : undefined}
          >
            <h2 className="text-4xl mb-4 serif text-blue-wedding">Дякуємо!</h2>
            <p className="text-lg font-light text-blue-wedding/70 italic">
              Ваша відповідь збережена. До зустрічі на весіллі!
            </p>
          </div>
        </section>
    );
  }

  return (
      <section ref={sectionRef} className="py-24 px-6 bg-slate-50 text-blue-wedding overflow-hidden">
        <style>{`
        /* ✅ only RSVPSection */
        @keyframes rsvpS-inLeft {
          0%   { opacity: 0; transform: translateX(-52px) translateY(10px) scale(.985); filter: blur(12px); }
          70%  { opacity: 1; transform: translateX(2px) translateY(-2px) scale(1.01); filter: blur(0); }
          100% { opacity: 1; transform: translateX(0) translateY(0) scale(1); }
        }

        /* subtle inner elements */
        @keyframes rsvpS-up {
          0%   { opacity: 0; transform: translateY(18px); filter: blur(10px); }
          70%  { opacity: 1; transform: translateY(-1px); filter: blur(0); }
          100% { opacity: 1; transform: translateY(0); }
        }

        .rsvpS-hidden { opacity: 0; transform: translateX(-28px); filter: blur(10px); }
        .rsvpS-play { will-change: transform, opacity, filter; }

        @media (prefers-reduced-motion: reduce) {
          .rsvpS-hidden { opacity: 1 !important; transform: none !important; filter: none !important; }
        }
      `}</style>

        <div className="max-w-2xl mx-auto">
          <div
              key={`rsvpS-card-${runKey}`}
              className={`bg-white p-10 md:p-16 rounded-3xl shadow-2xl border border-slate-100 ${blockStyle}`}
              style={play ? anim("rsvpS-inLeft", tCardDur, tCardDelay) : undefined}
          >
            <h2
                className={`text-4xl md:text-5xl text-center mb-12 serif uppercase tracking-[0.2em] ${
                    play ? "rsvpS-play" : "rsvpS-hidden"
                }`}
                style={play ? anim("rsvpS-up", 900, tCardDelay + 220) : undefined}
            >
              Анкета гостя
            </h2>

            <form onSubmit={handleSubmit} className="space-y-12">
              <div>
                <label className="block text-sm uppercase tracking-widest font-semibold mb-4">
                  Ваше імʼя та прізвище
                </label>
                <input
                    type="text"
                    required
                    placeholder="Введіть тут..."
                    className="w-full border-b-2 border-slate-200 py-4 focus:outline-none focus:border-blue-wedding transition-colors bg-transparent text-lg"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
                {error && <p className="mt-3 text-sm text-red-500">{error}</p>}
              </div>

              <div>
                <label className="block text-sm uppercase tracking-widest font-semibold mb-6">
                  Чи плануєте ви бути на весіллі?
                </label>
                <div className="flex gap-12">
                  {["Так.", "Ні."].map((opt) => (
                      <label key={opt} className="flex items-center cursor-pointer group">
                        <div className="relative">
                          <input
                              type="radio"
                              name="attending"
                              required
                              className="sr-only"
                              checked={formData.attending === opt}
                              onChange={() =>
                                  setFormData({
                                    ...formData,
                                    attending: opt,
                                    alcohol: opt === "Ні." ? [] : formData.alcohol,
                                  })
                              }
                          />
                          <div
                              className={`w-8 h-8 rounded-full border-2 border-slate-300 mr-4 flex items-center justify-center transition-all ${
                                  formData.attending === opt
                                      ? "bg-blue-wedding border-blue-wedding"
                                      : "group-hover:border-blue-wedding"
                              }`}
                          >
                            {formData.attending === opt && <div className="w-3 h-3 bg-white rounded-full" />}
                          </div>
                        </div>
                        <span className="text-xl font-light">{opt}</span>
                      </label>
                  ))}
                </div>
              </div>

              {formData.attending === "Так." && (
                  <div>
                    <label className="block text-sm uppercase tracking-widest font-semibold mb-6">
                      Вкажіть ваші побажання по алкогольним напоям:
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {alcoholOptions.map((option) => (
                          <label key={option} className="flex items-center cursor-pointer group">
                            <div className="relative">
                              <input
                                  type="checkbox"
                                  className="sr-only"
                                  onChange={() => toggleAlcohol(option)}
                                  checked={formData.alcohol.includes(option)}
                              />
                              <div
                                  className={`w-6 h-6 border-2 border-slate-300 mr-4 transition-all flex items-center justify-center ${
                                      formData.alcohol.includes(option)
                                          ? "bg-blue-wedding border-blue-wedding"
                                          : "group-hover:border-blue-wedding"
                                  }`}
                              >
                                {formData.alcohol.includes(option) && (
                                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                              </div>
                            </div>
                            <span className="text-xl font-light">{option}</span>
                          </label>
                      ))}
                    </div>
                  </div>
              )}

              <div className="pt-6">
                <button
                    type="submit"
                    disabled={isSending}
                    className="w-full bg-blue-wedding text-white py-6 rounded-full uppercase tracking-[0.3em] text-sm font-semibold hover:bg-slate-800 transition-all shadow-xl transform active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSending ? "Відправляємо..." : "Відправити"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
  );
};

export default RSVPSection;
