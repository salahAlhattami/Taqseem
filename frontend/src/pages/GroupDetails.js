import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ChevronRight, Plus, UserPlus, X, Search } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const GroupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddMember, setShowAddMember] = useState(false);
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (id && id !== 'new') {
      fetchGroupDetails();
    }
  }, [id]);

  const fetchGroupDetails = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/groups/${id}`);
      setData(response.data);
    } catch (error) {
      toast.error('فشل تحميل المجموعة');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query) => {
    setSearchEmail(query);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const response = await axios.get(`${API_URL}/api/users/search?q=${encodeURIComponent(query)}`);
      const existingIds = data?.group?.members?.map(m => m.id) || [];
      setSearchResults(response.data.filter(u => !existingIds.includes(u.id)));
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  const handleAddMember = async (email) => {
    setAdding(true);
    try {
      await axios.post(`${API_URL}/api/groups/${id}/members`, { email });
      toast.success('تم إضافة العضو بنجاح');
      setShowAddMember(false);
      setSearchEmail('');
      setSearchResults([]);
      fetchGroupDetails();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'فشل إضافة العضو');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto h-[100dvh] bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!data) return null;

  const { group, expenses, balances } = data;
  const totalBalance = Object.values(balances).reduce((sum, val) => sum + Math.abs(val), 0);

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-slate-50 flex flex-col" data-testid="group-details-screen">
      <div className="brand-gradient-vertical p-6 pb-8">
        <button onClick={() => navigate(-1)} className="mb-4" data-testid="back-btn">
          <ChevronRight className="text-white" size={24} />
        </button>
        
        <div className="text-center text-white">
          <div className="text-5xl mb-3">{group.icon}</div>
          <h1 className="text-3xl font-bold mb-2">{group.name}</h1>
          <p className="text-blue-100">{group.members?.length || 0} أعضاء</p>
        </div>
        
        <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 mt-6">
          <p className="text-white/80 text-sm text-center mb-1">إجمالي الرصيد</p>
          <p className="text-white text-3xl font-bold text-center" data-testid="total-balance">
            {totalBalance.toFixed(2)} {group.currency || 'ر.س'}
          </p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-24">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-900">الأعضاء</h2>
            <button
              onClick={() => setShowAddMember(true)}
              className="flex items-center gap-1 text-blue-600 font-semibold text-sm active:scale-95 transition-transform"
              data-testid="add-member-btn"
            >
              <UserPlus size={18} />
              إضافة عضو
            </button>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
            {group.members?.map((member) => (
              <div key={member.id} className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-lg font-bold text-blue-600">{member.name?.charAt(0)}</span>
                  </div>
                  <span className="font-semibold text-slate-900">{member.name}</span>
                </div>
                <span className={`font-bold text-lg ${
                  balances[member.id] > 0 ? 'text-green-600' : balances[member.id] < 0 ? 'text-red-600' : 'text-slate-500'
                }`}>
                  {balances[member.id] > 0 ? '+' : ''}{balances[member.id]?.toFixed(2) || '0.00'}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        <div>
          <h2 className="text-lg font-bold text-slate-900 mb-3">المصاريف</h2>
          {expenses.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center">
              <p className="text-slate-500">لا توجد مصاريف بعد</p>
            </div>
          ) : (
            <div className="space-y-3">
              {expenses.map((expense) => {
                const payers = expense.payers || [];
                const payerNames = payers.length > 0
                  ? payers.map(p => group.members.find(m => m.id === p.user_id)?.name || '؟').join('، ')
                  : (group.members.find(m => m.id === expense.paid_by)?.name || 'غير معروف');
                return (
                  <div
                    key={expense.id}
                    className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4"
                    data-testid={`expense-${expense.id}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg">{expense.description}</h3>
                        <p className="text-sm text-slate-500">دفعها: {payerNames}</p>
                      </div>
                      <p className="text-xl font-bold text-blue-600">{expense.amount} {group.currency || 'ر.س'}</p>
                    </div>
                    <p className="text-xs text-slate-400">{expense.date}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      
      <button
        onClick={() => navigate(`/expenses/add?group=${id}`)}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 h-14 px-8 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-xl hover:opacity-90 transition-all active:scale-95 flex items-center gap-2"
        data-testid="add-expense-fab"
      >
        <Plus size={20} />
        إضافة مصروف
      </button>

      {showAddMember && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end justify-center" data-testid="add-member-modal">
          <div className="max-w-md w-full bg-white rounded-t-3xl shadow-2xl p-6 animate-in slide-in-from-bottom">
            <div className="flex items-center justify-between mb-6">
              <button onClick={() => { setShowAddMember(false); setSearchEmail(''); setSearchResults([]); }} data-testid="close-add-member-modal">
                <X size={24} className="text-slate-700" />
              </button>
              <h2 className="text-xl font-bold text-slate-900">إضافة عضو</h2>
              <div className="w-6"></div>
            </div>
            
            <div className="relative mb-4">
              <Search size={20} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchEmail}
                onChange={(e) => handleSearch(e.target.value)}
                className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl pr-12 pl-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
                placeholder="ابحث بالاسم أو البريد الإلكتروني..."
                autoFocus
                data-testid="search-member-input"
              />
            </div>

            {searching && (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-600 border-t-transparent mx-auto"></div>
              </div>
            )}

            <div className="max-h-64 overflow-y-auto space-y-2">
              {searchResults.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-xl"
                  data-testid={`search-result-${u.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-lg font-bold text-blue-600">{u.name?.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAddMember(u.email)}
                    disabled={adding}
                    className="h-10 px-4 bg-blue-600 text-white rounded-xl font-semibold text-sm hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50"
                    data-testid={`add-member-${u.id}`}
                  >
                    {adding ? '...' : 'إضافة'}
                  </button>
                </div>
              ))}
              
              {searchEmail.length >= 2 && searchResults.length === 0 && !searching && (
                <p className="text-center text-slate-500 py-4">لا توجد نتائج</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupDetails;
