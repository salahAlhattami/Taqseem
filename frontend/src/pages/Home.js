import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Bell, Scan, Users, Wallet, Plus, Home as HomeIcon, BarChart3, User } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Home = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [summary, setSummary] = useState(null);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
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
    } catch (error) {
      toast.error('فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto h-[100dvh] bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-slate-50 flex flex-col" data-testid="home-screen">
      <div className="brand-gradient p-6 pb-8">
        <div className="flex justify-between items-center mb-6">
          <Bell className="text-white" size={24} data-testid="notification-icon" />
          <h1 className="text-xl font-bold text-white">مرحباً، {user?.name || 'أحمد'} 👋</h1>
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
            <User size={20} className="text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 flex gap-4">
          <div className="flex-1 text-center">
            <p className="text-white/80 text-sm mb-1">يدينون لك</p>
            <p className="text-white text-2xl font-bold" data-testid="owed-to-you">{summary?.owed_to_you?.toFixed(2) || '0.00'} ر.س</p>
          </div>
          <div className="w-px bg-white/30"></div>
          <div className="flex-1 text-center">
            <p className="text-white/80 text-sm mb-1">تدين بـ</p>
            <p className="text-white text-2xl font-bold" data-testid="you-owe">{summary?.you_owe?.toFixed(2) || '0.00'} ر.س</p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-3">الإجراءات السريعة</h2>
          <div className="grid grid-cols-4 gap-3">
            <button
              onClick={() => navigate('/expenses/scan')}
              className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl shadow-sm active:bg-slate-50 transition-colors"
              data-testid="quick-action-scan"
            >
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <Scan size={20} className="text-blue-600" />
              </div>
              <span className="text-xs font-semibold text-slate-700">مسح إيصال</span>
            </button>
            
            <button
              onClick={() => navigate('/groups/new')}
              className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl shadow-sm active:bg-slate-50 transition-colors"
              data-testid="quick-action-create-group"
            >
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <Users size={20} className="text-green-600" />
              </div>
              <span className="text-xs font-semibold text-slate-700">إنشاء مجموعة</span>
            </button>
            
            <button
              className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl shadow-sm active:bg-slate-50 transition-colors"
              data-testid="quick-action-settle"
            >
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <Wallet size={20} className="text-purple-600" />
              </div>
              <span className="text-xs font-semibold text-slate-700">تسوية</span>
            </button>
            
            <button
              onClick={() => navigate('/expenses/add')}
              className="flex flex-col items-center gap-2 p-3 bg-white rounded-2xl shadow-sm active:bg-slate-50 transition-colors"
              data-testid="quick-action-add-expense"
            >
              <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                <Plus size={20} className="text-orange-600" />
              </div>
              <span className="text-xs font-semibold text-slate-700">إضافة مصروف</span>
            </button>
          </div>
        </div>
        
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-3">مجموعاتي</h2>
          {groups.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center">
              <p className="text-slate-500">لا توجد مجموعات بعد</p>
              <button
                onClick={() => navigate('/groups/new')}
                className="mt-3 text-blue-600 font-bold"
              >
                إنشاء مجموعة
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {groups.map((group) => (
                <div
                  key={group.id}
                  onClick={() => navigate(`/groups/${group.id}`)}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 active:bg-slate-50 transition-colors cursor-pointer"
                  data-testid={`group-card-${group.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-2xl">
                      {group.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-900">{group.name}</h3>
                      <p className="text-sm text-slate-500">{group.members?.length || 0} أعضاء</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-3">آخر المصاريف</h2>
          {summary?.recent_expenses?.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center">
              <p className="text-slate-500">لا توجد مصاريف بعد</p>
            </div>
          ) : (
            <div className="space-y-3">
              {summary?.recent_expenses?.map((expense, index) => (
                <div
                  key={expense.id || index}
                  className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4"
                  data-testid={`expense-item-${index}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">{expense.description}</h3>
                      <p className="text-sm text-slate-500">{expense.date}</p>
                    </div>
                    <p className="text-lg font-bold text-slate-900">{expense.amount} ر.س</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <button
        onClick={() => navigate('/expenses/add')}
        className="fixed bottom-20 left-1/2 -translate-x-1/2 w-14 h-14 bg-blue-600 text-white rounded-full shadow-xl flex items-center justify-center hover:bg-blue-700 active:scale-95 transition-all z-50"
        data-testid="fab-add-expense"
      >
        <Plus size={28} />
      </button>
      
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200 px-6 py-3 flex justify-around" data-testid="bottom-nav">
        <button className="flex flex-col items-center gap-1 text-blue-600" data-testid="nav-home">
          <HomeIcon size={24} />
          <span className="text-xs font-semibold">الرئيسية</span>
        </button>
        <button onClick={() => navigate('/groups')} className="flex flex-col items-center gap-1 text-slate-400" data-testid="nav-groups">
          <Users size={24} />
          <span className="text-xs">مجموعاتي</span>
        </button>
        <button onClick={() => navigate('/reports')} className="flex flex-col items-center gap-1 text-slate-400" data-testid="nav-reports">
          <BarChart3 size={24} />
          <span className="text-xs">التقارير</span>
        </button>
        <button onClick={() => navigate('/account')} className="flex flex-col items-center gap-1 text-slate-400" data-testid="nav-account">
          <User size={24} />
          <span className="text-xs">حسابي</span>
        </button>
      </nav>
    </div>
  );
};

export default Home;