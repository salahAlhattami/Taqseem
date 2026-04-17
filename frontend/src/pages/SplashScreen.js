import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GitBranch } from 'lucide-react';

const SplashScreen = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding');
      if (hasSeenOnboarding) {
        navigate('/login');
      } else {
        navigate('/onboarding');
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="h-[100dvh] w-full brand-gradient-vertical flex flex-col items-center justify-center text-white" data-testid="splash-screen">
      <div className="animate-pulse">
        <GitBranch size={80} strokeWidth={2.5} />
      </div>
      <h1 className="text-5xl font-bold mt-6" style={{ fontFamily: 'Tajawal, sans-serif' }}>تقسيم</h1>
      <p className="text-xl mt-3 text-blue-100">الحساب يجمع</p>
    </div>
  );
};

export default SplashScreen;