
import React, { useEffect, useRef, useState } from 'react';
import IntroSection from './components/IntroSection';
import WelcomeSection from './components/WelcomeSection';
import LocationSection from './components/LocationSection';
import TimingSection from './components/TimingSection';
import DressCodeSection from './components/DressCodeSection';
import CountdownSection from './components/CountdownSection';
import HotelsSection from './components/HotelsSection';
import RSVPSection from './components/RSVPSection';
import VideoSection from './components/VideoSection';

const App: React.FC = () => {
  const sectionsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1 }
    );

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen">
      <IntroSection />
      <WelcomeSection />
      <LocationSection />
      <TimingSection />
      <DressCodeSection />
      <CountdownSection />
      <HotelsSection />
      <RSVPSection />
      <VideoSection />
    </div>
  );
};

export default App;
