import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_bill-share-19/artifacts/8c9odmir_%D8%B4%D8%B9%D8%A7%D8%B1%20%D8%AA%D9%82%D8%B3%D9%8A%D9%85.png';

const SplashScreen = () => {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
    const timer = setTimeout(() => {
      const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
      navigate(hasSeenOnboarding ? '/login' : '/onboarding');
    }, 2500);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="max-w-md mx-auto h-[100dvh] flex flex-col items-center justify-center relative overflow-hidden" data-testid="splash-screen"
      style={{ background: 'linear-gradient(180deg, #0a1929 0%, #132f4c 40%, #1e3a5f 100%)' }}>
      
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute w-80 h-80 rounded-full opacity-10" 
          style={{ background: 'radial-gradient(circle, #5b9bd5, transparent)', top: '-10%', right: '-20%' }} />
        <div className="absolute w-60 h-60 rounded-full opacity-8" 
          style={{ background: 'radial-gradient(circle, #2563EB, transparent)', bottom: '10%', left: '-15%' }} />
      </div>

      <div className={`relative z-10 flex flex-col items-center transition-all duration-1000 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="anim-logo mb-4">
          <img src={LOGO_URL} alt="تقسيم" className="w-40 h-40 object-contain drop-shadow-2xl" />
        </div>
      </div>

      <div className={`absolute bottom-16 flex gap-1.5 transition-all duration-700 delay-700 ${show ? 'opacity-100' : 'opacity-0'}`}>
        <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse" style={{ animationDelay: '0s' }} />
        <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse" style={{ animationDelay: '0.2s' }} />
        <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse" style={{ animationDelay: '0.4s' }} />
      </div>
    </div>
  );
};

export default SplashScreen;
