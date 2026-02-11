
import React, { useState, useEffect } from 'react';

const CountdownSection: React.FC = () => {
  const targetDate = new Date('2026-08-13T16:00:00').getTime();
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(timer);
      } else {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <section className="py-24 px-6 bg-blue-wedding text-white">
      <div className="max-w-4xl mx-auto text-center fade-in">
        <h2 className="text-3xl md:text-5xl mb-16 serif uppercase tracking-widest">Чекаємо на вас через</h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
          {[
            { label: 'Днів', value: timeLeft.days },
            { label: 'Годин', value: timeLeft.hours },
            { label: 'Хвилин', value: timeLeft.minutes },
            { label: 'Секунд', value: timeLeft.seconds }
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <span className="text-6xl md:text-8xl font-light mb-4 serif leading-none">{item.value}</span>
              <span className="text-sm md:text-base uppercase tracking-[0.3em] font-light opacity-70">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CountdownSection;
