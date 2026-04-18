import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Bell, Scan, Users, Wallet, Plus, Home as HomeIcon, BarChart3, User, TrendingUp, TrendingDown, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_bill-share-19/artifacts/8c9odmir_%D8%B4%D8%B9%D8%A7%D8%B1%20%D8%AA%D9%82%D8%B3%D9%8A%D9%85.png';
const API_URL = process.env.REACT_APP_BACKEND_URL;

const Home = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [summary, setSummary] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchData();
  }, [token, navigate]);

  const fetchData = async () => {
    try {
      const [summaryRes, groupsRes] = await Promise.all([
        axios.get(`${API_URL}/api/dashboard/summary`),
        axios.get(`${API_URL}/api/groups`)
      ]);
      setSummary(summaryRes.data);
      setGroups(groupsRes.data);
    } catch (error) { toast.error('فشل تحميل البيانات'); }
    finally { setLoading(false); }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto h-[100dvh] flex items-center justify-center" style={{ background: '#0f2137' }}>
        <div className="w-12 h-12 border-3 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
      </div>
    );
  }

  const quickActions = [
    { label: 'مسح إيصال', icon: Scan, color: '#2563EB', bg: '#dbeafe', action: () => navigate('/expenses/scan'), testId: 'quick-action-scan' },
    { label: 'مجموعة جديدة', icon: Users, color: '#059669', bg: '#d1fae5', action: () => navigate('/groups/new'), testId: 'quick-action-create-group' },
    { label: 'تسوية', icon: Wallet, color: '#7c3aed', bg: '#ede9fe', action: () => {}, testId: 'quick-action-settle' },
    { label: 'إضافة مصروف', icon: Plus, color: '#ea580c', bg: '#ffedd5', action: () => navigate('/expenses/add'), testId: 'quick-action-add-expense' },
  ];

  return (
    <div className="max-w-md mx-auto h-[100dvh] flex flex-col sm:shadow-2xl overflow-hidden" style={{ background: '#f1f5fb' }} data-testid="home-screen">
      {/* Header */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #0f2137 0%, #1e3a5f 60%, #2563EB 100%)' }}>
        <div className="absolute w-48 h-48 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #5b9bd5, transparent)', top: '-40px', left: '-20px' }} />
        
        <div className="relative z-10 p-5 pb-2">
          <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="" className="w-9 h-9 object-contain" />
              <div>
                <p className="text-blue-200/70 text-xs">مرحباً بك</p>
                <h1 className="text-lg font-bold text-white">{user?.name || 'مستخدم'}</h1>
              </div>
            </div>
            <button className="w-10 h-10 rounded-full glass flex items-center justify-center" data-testid="notification-icon">
              <Bell size={18} className="text-white" />
            </button>
          </div>
        </div>

        {/* Balance Cards */}
        <div className="relative z-10 px-5 pb-6 grid grid-cols-2 gap-3">
          <div className="glass rounded-2xl p-4 anim-fade-up delay-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-full bg-emerald-400/20 flex items-center justify-center">
                <TrendingUp size={14} className="text-emerald-300" />
              </div>
              <span className="text-blue-100/70 text-xs">يدينون لك</span>
            </div>
            <p className="text-white text-xl font-bold" data-testid="owed-to-you">{summary?.owed_to_you?.toFixed(0) || '0'} <span className="text-sm font-normal text-blue-200/60">ر.س</span></p>
          </div>
          <div className="glass rounded-2xl p-4 anim-fade-up delay-2">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-7 h-7 rounded-full bg-red-400/20 flex items-center justify-center">
                <TrendingDown size={14} className="text-red-300" />
              </div>
              <span className="text-blue-100/70 text-xs">تدين بـ</span>
            </div>
            <p className="text-white text-xl font-bold" data-testid="you-owe">{summary?.you_owe?.toFixed(0) || '0'} <span className="text-sm font-normal text-blue-200/60">ر.س</span></p>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 pt-5 pb-28 space-y-6">
        {/* Quick Actions */}
        <div className="anim-fade-up delay-3">
          <h2 className="text-base font-bold text-slate-800 mb-3">الإجراءات السريعة</h2>
          <div className="grid grid-cols-4 gap-2.5">
            {quickActions.map(({ label, icon: Icon, color, bg, action, testId }) => (
              <button key={testId} onClick={action} className="flex flex-col items-center gap-2 p-3 card-elevated !rounded-2xl" data-testid={testId}>
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: bg }}>
                  <Icon size={20} style={{ color }} />
                </div>
                <span className="text-[11px] font-semibold text-slate-600 leading-tight text-center">{label}</span>
              </button>
            ))}
          </div>
        </div>
        
        {/* Groups */}
        <div className="anim-fade-up delay-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-800">مجموعاتي</h2>
            {groups.length > 0 && (
              <button onClick={() => navigate('/groups/new')} className="text-blue-600 font-semibold text-xs flex items-center gap-1">
                عرض الكل <ChevronLeft size={14} />
              </button>
            )}
          </div>
          {groups.length === 0 ? (
            <div className="card-elevated p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-3">
                <Users size={28} className="text-blue-400" />
              </div>
              <p className="text-slate-500 text-sm mb-3">لا توجد مجموعات بعد</p>
              <button onClick={() => navigate('/groups/new')} className="text-blue-600 font-bold text-sm">إنشاء مجموعة</button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {groups.map((group, i) => (
                <div key={group.id} onClick={() => navigate(`/groups/${group.id}`)}
                  className="card-elevated p-4 cursor-pointer flex items-center gap-3"
                  style={{ animationDelay: `${0.4 + i * 0.05}s` }}
                  data-testid={`group-card-${group.id}`}>
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: '#f1f5f9' }}>
                    {group.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-800 text-[15px]">{group.name}</h3>
                    <p className="text-xs text-slate-400">{group.members?.length || 0} أعضاء</p>
                  </div>
                  <ChevronLeft size={18} className="text-slate-300 shrink-0" />
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Recent Expenses */}
        <div className="anim-fade-up delay-5">
          <h2 className="text-base font-bold text-slate-800 mb-3">آخر المصاريف</h2>
          {(!summary?.recent_expenses || summary.recent_expenses.length === 0) ? (
            <div className="card-elevated p-8 text-center">
              <p className="text-slate-400 text-sm">لا توجد مصاريف بعد</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {summary.recent_expenses.map((expense, index) => (
                <div key={expense.id || index} className="card-elevated p-4 flex items-center justify-between" data-testid={`expense-item-${index}`}>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-800 text-[15px] truncate">{expense.description}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{expense.date}</p>
                  </div>
                  <p className="text-base font-bold text-slate-800 shrink-0 mr-3">{expense.amount} <span className="text-xs text-slate-400 font-normal">ر.س</span></p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* FAB */}
      <button onClick={() => navigate('/expenses/add')}
        className="fixed bottom-[88px] left-1/2 -translate-x-1/2 w-14 h-14 rounded-full shadow-xl flex items-center justify-center active:scale-90 transition-transform z-50"
        style={{ background: 'linear-gradient(135deg, #1e3a5f, #2563EB)', boxShadow: '0 8px 24px rgba(37,99,235,0.4)' }}
        data-testid="fab-add-expense">
        <Plus size={26} className="text-white" />
      </button>
      
      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bottom-nav px-2 py-2 flex justify-around z-40" data-testid="bottom-nav">
        {[
          { icon: HomeIcon, label: 'الرئيسية', active: true, path: '/home', testId: 'nav-home' },
          { icon: Users, label: 'مجموعاتي', active: false, path: '/groups/new', testId: 'nav-groups' },
          { icon: BarChart3, label: 'التقارير', active: false, path: '/reports', testId: 'nav-reports' },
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

export default Home;
