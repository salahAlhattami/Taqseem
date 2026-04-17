import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, Users, BarChart3, User, LogOut } from 'lucide-react';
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
    <div className="max-w-md mx-auto h-[100dvh] bg-slate-50 flex flex-col" data-testid="account-screen">
      <div className="brand-gradient p-6 pb-12">
        <h1 className="text-2xl font-bold text-white mb-6">حسابي</h1>
        
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center">
            <User size={40} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{user?.name || 'مستخدم'}</h2>
            <p className="text-blue-100">{user?.email || ''}</p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 p-6 space-y-4 pb-24">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-4 border-b border-slate-100">
            <p className="text-sm text-slate-500">رقم الجوال</p>
            <p className="text-lg font-semibold text-slate-900">{user?.phone || 'غير محدد'}</p>
          </div>
          <div className="p-4">
            <p className="text-sm text-slate-500">حالة التحقق</p>
            <p className="text-lg font-semibold text-green-600">
              {user?.verified ? 'متحقق ✓' : 'غير متحقق'}
            </p>
          </div>
        </div>
        
        <button
          onClick={handleLogout}
          className="w-full h-14 bg-red-50 text-red-600 border border-red-200 rounded-2xl font-bold hover:bg-red-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          data-testid="logout-btn"
        >
          <LogOut size={20} />
          تسجيل الخروج
        </button>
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
        <button onClick={() => navigate('/reports')} className="flex flex-col items-center gap-1 text-slate-400" data-testid="nav-reports">
          <BarChart3 size={24} />
          <span className="text-xs">التقارير</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-blue-600" data-testid="nav-account">
          <User size={24} />
          <span className="text-xs font-semibold">حسابي</span>
        </button>
      </nav>
    </div>
  );
};

export default Account;