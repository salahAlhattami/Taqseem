import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, Users, BarChart3, User, LogOut, Phone, ShieldCheck, Mail, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

const Account = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    toast.success('تم تسجيل الخروج');
    navigate('/login');
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] flex flex-col sm:shadow-2xl overflow-hidden" style={{ background: '#f1f5fb' }} data-testid="account-screen">
      {/* Header */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #0f2137 0%, #1e3a5f 60%, #2563EB 100%)' }}>
        <div className="relative z-10 p-5 pb-8">
          <h1 className="text-xl font-bold text-white mb-6 anim-fade-up">حسابي</h1>
          <div className="flex items-center gap-4 anim-fade-up delay-1">
            <div className="w-18 h-18 rounded-2xl flex items-center justify-center text-3xl font-bold text-white" style={{ width: 72, height: 72, background: 'rgba(255,255,255,0.15)' }}>
              {user?.name?.charAt(0) || 'م'}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user?.name || 'مستخدم'}</h2>
              <p className="text-blue-200/60 text-sm mt-0.5">{user?.email || ''}</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 px-5 pt-5 pb-28 space-y-4 overflow-y-auto">
        <div className="card-elevated overflow-hidden anim-fade-up delay-2">
          <div className="flex items-center gap-4 p-4 border-b border-slate-50">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Phone size={18} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-[11px] text-slate-400 font-semibold">رقم الجوال</p>
              <p className="text-sm font-bold text-slate-800 mt-0.5" dir="ltr">{user?.phone || 'غير محدد'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 border-b border-slate-50">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Mail size={18} className="text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-[11px] text-slate-400 font-semibold">البريد الإلكتروني</p>
              <p className="text-sm font-bold text-slate-800 mt-0.5">{user?.email || 'غير محدد'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: user?.verified ? '#d1fae5' : '#fef2f2' }}>
              <ShieldCheck size={18} style={{ color: user?.verified ? '#059669' : '#ef4444' }} />
            </div>
            <div className="flex-1">
              <p className="text-[11px] text-slate-400 font-semibold">حالة التحقق</p>
              <p className={`text-sm font-bold mt-0.5 ${user?.verified ? 'text-emerald-600' : 'text-red-500'}`}>
                {user?.verified ? 'تم التحقق' : 'غير متحقق'}
              </p>
            </div>
          </div>
        </div>
        
        <button onClick={handleLogout}
          className="w-full h-14 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 active:scale-[0.97] transition-all anim-fade-up delay-3"
          style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca' }}
          data-testid="logout-btn">
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </div>
      
      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bottom-nav px-2 py-2 flex justify-around z-40" data-testid="bottom-nav">
        {[
          { icon: Home, label: 'الرئيسية', active: false, path: '/home', testId: 'nav-home' },
          { icon: Users, label: 'مجموعاتي', active: false, path: '/groups/new', testId: 'nav-groups' },
          { icon: BarChart3, label: 'التقارير', active: false, path: '/reports', testId: 'nav-reports' },
          { icon: User, label: 'حسابي', active: true, path: '/account', testId: 'nav-account' },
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

export default Account;
