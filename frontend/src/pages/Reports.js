import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Users, BarChart3, User } from 'lucide-react';

const Reports = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-slate-50 flex flex-col" data-testid="reports-screen">
      <div className="brand-gradient p-6">
        <h1 className="text-2xl font-bold text-white">التقارير</h1>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
            <BarChart3 size={48} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">قريباً</h2>
          <p className="text-slate-600">ستتوفر التقارير التفصيلية قريباً</p>
        </div>
      </div>
      
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200 px-6 py-3 flex justify-around" data-testid="bottom-nav">
        <button onClick={() => navigate('/home')} className="flex flex-col items-center gap-1 text-slate-400" data-testid="nav-home">
          <Home size={24} />
          <span className="text-xs">الرئيسية</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-slate-400" data-testid="nav-groups">
          <Users size={24} />
          <span className="text-xs">مجموعاتي</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-blue-600" data-testid="nav-reports">
          <BarChart3 size={24} />
          <span className="text-xs font-semibold">التقارير</span>
        </button>
        <button onClick={() => navigate('/account')} className="flex flex-col items-center gap-1 text-slate-400" data-testid="nav-account">
          <User size={24} />
          <span className="text-xs">حسابي</span>
        </button>
      </nav>
    </div>
  );
};

export default Reports;