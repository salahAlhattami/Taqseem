import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Users, BarChart3, User, Clock } from 'lucide-react';

const Reports = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-md mx-auto h-[100dvh] flex flex-col sm:shadow-2xl overflow-hidden" style={{ background: '#f1f5fb' }} data-testid="reports-screen">
      <div className="relative p-5 pb-6" style={{ background: 'linear-gradient(160deg, #0f2137 0%, #1e3a5f 100%)' }}>
        <h1 className="text-xl font-bold text-white anim-fade-up">التقارير</h1>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center anim-fade-scale">
          <div className="w-24 h-24 rounded-3xl mx-auto mb-5 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #dbeafe, #ede9fe)' }}>
            <Clock size={44} className="text-blue-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">قريباً</h2>
          <p className="text-slate-400 text-sm max-w-[200px] mx-auto leading-relaxed">ستتوفر التقارير التفصيلية والرسوم البيانية قريباً</p>
        </div>
      </div>
      
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bottom-nav px-2 py-2 flex justify-around z-40" data-testid="bottom-nav">
        {[
          { icon: Home, label: 'الرئيسية', active: false, path: '/home', testId: 'nav-home' },
          { icon: Users, label: 'مجموعاتي', active: false, path: '/groups/new', testId: 'nav-groups' },
          { icon: BarChart3, label: 'التقارير', active: true, path: '/reports', testId: 'nav-reports' },
          { icon: User, label: 'حسابي', active: false, path: '/account', testId: 'nav-account' },
        ].map(({ icon: Icon, label, active, path, testId }) => (
          <button key={testId} onClick={() => !active && navigate(path)}
            className={`flex flex-col items-center gap-0.5 py-2 px-4 rounded-2xl transition-all ${active ? 'bg-blue-50' : ''}`}
            data-testid={testId}>
            <Icon size={22} className={`nav-icon ${active ? 'text-blue-600' : 'text-slate-400'}`} />
            <span className={`text-[10px] font-semibold ${active ? 'text-blue-600' : 'text-slate-400'}`}>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default Reports;
