import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Receipt, Globe, Handshake, ChevronLeft, ArrowLeft } from 'lucide-react';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_bill-share-19/artifacts/8c9odmir_%D8%B4%D8%B9%D8%A7%D8%B1%20%D8%AA%D9%82%D8%B3%D9%8A%D9%85.png';

const steps = [
  {
    icon: Receipt,
    title: 'تقسيم سهل للمصاريف',
    description: 'قسّم فواتيرك ومصاريفك مع أصدقائك وعائلتك بضغطة زر واحدة',
    color: '#2563EB',
    bgColor: '#dbeafe'
  },
  {
    icon: Globe,
    title: 'دعم عملات متعددة',
    description: 'ريال سعودي، درهم إماراتي، دولار، يورو وعملات أخرى',
    color: '#059669',
    bgColor: '#d1fae5'
  },
  {
    icon: Handshake,
    title: 'تسوية ذكية',
    description: 'تتبع من يدين لمن بدقة، وسوّي الحسابات بأقل عدد من التحويلات',
    color: '#7c3aed',
    bgColor: '#ede9fe'
  }
];

const Onboarding = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const step = steps[currentStep];
  const StepIcon = step.icon;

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
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col sm:shadow-2xl sm:border sm:border-slate-200 sm:rounded-3xl sm:my-4 overflow-hidden" data-testid="onboarding-screen">
      {/* Header */}
      <div className="flex items-center justify-between p-5">
        <img src={LOGO_URL} alt="تقسيم" className="w-10 h-10 object-contain" />
        {currentStep < steps.length - 1 && (
          <button onClick={handleSkip} className="text-slate-400 font-semibold text-sm px-4 py-2 rounded-full hover:bg-slate-50 transition-colors" data-testid="onboarding-skip-btn">
            تخطي
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8" key={currentStep}>
        <div className="w-36 h-36 rounded-[2.5rem] flex items-center justify-center mb-10 anim-fade-scale"
          style={{ backgroundColor: step.bgColor }}>
          <StepIcon size={72} style={{ color: step.color }} strokeWidth={1.5} />
        </div>
        
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-4 anim-fade-up">
          {step.title}
        </h2>
        
        <p className="text-base text-slate-500 text-center leading-relaxed max-w-[280px] anim-fade-up delay-1">
          {step.description}
        </p>
      </div>
      
      {/* Footer */}
      <div className="p-6 pb-8 space-y-4">
        <div className="flex justify-center gap-2 mb-6">
          {steps.map((_, index) => (
            <div key={index} className={`h-1.5 rounded-full transition-all duration-500 ${
              index === currentStep ? 'w-10' : 'w-3'
            }`} style={{ backgroundColor: index === currentStep ? step.color : '#e2e8f0' }} />
          ))}
        </div>
        
        <button onClick={handleNext}
          className="btn-primary flex items-center justify-center gap-2"
          style={{ background: `linear-gradient(135deg, ${step.color}, ${step.color}dd)` }}
          data-testid="onboarding-next-btn">
          {currentStep < steps.length - 1 ? 'التالي' : 'ابدأ الآن'}
          <ArrowLeft size={20} />
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
