import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Receipt, Users, Wallet, ChevronLeft } from 'lucide-react';

const steps = [
  {
    icon: Receipt,
    title: 'تقسيم سهل للمصاريف',
    description: 'قسّم فواتيرك مع أصدقائك بسهولة'
  },
  {
    icon: Wallet,
    title: 'دعم عملات متعددة',
    description: 'ريال سعودي، درهم إماراتي، وعملات أخرى'
  },
  {
    icon: Users,
    title: 'تسوية ذكية',
    description: 'تتبع من يدين لمن، وسوّ بضغطة زر'
  }
];

const Onboarding = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const StepIcon = steps[currentStep].icon;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      localStorage.setItem('hasSeenOnboarding', 'true');
      navigate('/register');
    }
  };

  const handleSkip = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    navigate('/register');
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col" data-testid="onboarding-screen">
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="w-32 h-32 rounded-full brand-gradient flex items-center justify-center mb-8">
          <StepIcon size={64} className="text-white" strokeWidth={2} />
        </div>
        
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">
          {steps[currentStep].title}
        </h2>
        
        <p className="text-lg text-slate-600 text-center leading-relaxed">
          {steps[currentStep].description}
        </p>
        
        <div className="flex gap-2 mt-8">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`h-2 rounded-full transition-all ${
                index === currentStep ? 'w-8 bg-blue-600' : 'w-2 bg-slate-300'
              }`}
            />
          ))}
        </div>
      </div>
      
      <div className="p-6 space-y-3">
        <button
          onClick={handleNext}
          className="h-14 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-lg hover:opacity-90 transition-all active:scale-[0.98] w-full flex items-center justify-center gap-2"
          data-testid="onboarding-next-btn"
        >
          {currentStep < steps.length - 1 ? 'التالي' : 'ابدأ الآن'}
          <ChevronLeft size={20} />
        </button>
        
        {currentStep < steps.length - 1 && (
          <button
            onClick={handleSkip}
            className="h-14 bg-white text-slate-600 rounded-full font-bold hover:bg-slate-50 transition-all w-full"
            data-testid="onboarding-skip-btn"
          >
            تخطي
          </button>
        )}
      </div>
    </div>
  );
};

export default Onboarding;