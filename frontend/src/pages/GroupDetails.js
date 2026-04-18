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

  useEffect(() => { if (id && id !== 'new') fetchGroupDetails(); }, [id]);

  const fetchGroupDetails = async () => {
    try { const r = await axios.get(`${API_URL}/api/groups/${id}`); setData(r.data); }
    catch { toast.error('فشل تحميل المجموعة'); }
    finally { setLoading(false); }
  };

  const handleSearch = async (query) => {
    setSearchEmail(query);
    if (query.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const r = await axios.get(`${API_URL}/api/users/search?q=${encodeURIComponent(query)}`);
      const ids = data?.group?.members?.map(m => m.id) || [];
      setSearchResults(r.data.filter(u => !ids.includes(u.id)));
    } catch {} finally { setSearching(false); }
  };

  const handleAddMember = async (email) => {
    setAdding(true);
    try {
      await axios.post(`${API_URL}/api/groups/${id}/members`, { email });
      toast.success('تم إضافة العضو');
      setShowAddMember(false); setSearchEmail(''); setSearchResults([]);
      fetchGroupDetails();
    } catch (e) { toast.error(e.response?.data?.detail || 'فشل إضافة العضو'); }
    finally { setAdding(false); }
  };

  if (loading) return (
    <div className="max-w-md mx-auto h-[100dvh] flex items-center justify-center" style={{ background: '#0f2137' }}>
      <div className="w-12 h-12 border-3 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
    </div>
  );
  if (!data) return null;

  const { group, expenses, balances } = data;
  const totalBalance = Object.values(balances).reduce((s, v) => s + Math.abs(v), 0);
  const memberColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  return (
    <div className="max-w-md mx-auto h-[100dvh] flex flex-col sm:shadow-2xl overflow-hidden" style={{ background: '#f1f5fb' }} data-testid="group-details-screen">
      {/* Header */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #0f2137 0%, #1e3a5f 60%, #2563EB 100%)' }}>
        <div className="relative z-10 p-5">
          <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full glass flex items-center justify-center active:scale-90 transition-transform mb-4" data-testid="back-btn">
            <ChevronRight className="text-white" size={20} />
          </button>
          
          <div className="text-center text-white mb-4">
            <div className="text-5xl mb-2">{group.icon}</div>
            <h1 className="text-2xl font-bold anim-fade-up">{group.name}</h1>
            <p className="text-blue-200/60 text-sm mt-1">{group.members?.length || 0} أعضاء</p>
          </div>
          
          <div className="glass rounded-2xl p-4 text-center anim-fade-up delay-1">
            <p className="text-blue-100/60 text-xs mb-1">إجمالي الحركات</p>
            <p className="text-white text-2xl font-bold" data-testid="total-balance">
              {totalBalance.toFixed(0)} <span className="text-sm font-normal text-blue-200/50">{group.currency === 'AED' ? 'د.إ' : group.currency === 'USD' ? '$' : 'ر.س'}</span>
            </p>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 pt-5 pb-28 space-y-5">
        {/* Members */}
        <div className="anim-fade-up delay-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-800">الأعضاء</h2>
            <button onClick={() => setShowAddMember(true)} className="flex items-center gap-1.5 text-blue-600 font-semibold text-xs active:scale-95 transition-transform" data-testid="add-member-btn">
              <UserPlus size={15} /> إضافة عضو
            </button>
          </div>
          <div className="card-elevated p-1">
            {group.members?.map((member, i) => (
              <div key={member.id} className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ background: memberColors[i % memberColors.length] }}>
                    {member.name?.charAt(0)}
                  </div>
                  <span className="font-semibold text-slate-800 text-sm">{member.name}</span>
                </div>
                <span className={`font-bold text-sm ${balances[member.id] > 0 ? 'text-emerald-600' : balances[member.id] < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                  {balances[member.id] > 0 ? '+' : ''}{balances[member.id]?.toFixed(0) || '0'}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Expenses */}
        <div className="anim-fade-up delay-3">
          <h2 className="text-base font-bold text-slate-800 mb-3">المصاريف</h2>
          {expenses.length === 0 ? (
            <div className="card-elevated p-8 text-center">
              <p className="text-slate-400 text-sm">لا توجد مصاريف بعد</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {expenses.map((expense) => {
                const payers = expense.payers || [];
                const payerNames = payers.length > 0
                  ? payers.map(p => group.members.find(m => m.id === p.user_id)?.name || '؟').join('، ')
                  : (group.members.find(m => m.id === expense.paid_by)?.name || 'غير معروف');
                return (
                  <div key={expense.id} className="card-elevated p-4" data-testid={`expense-${expense.id}`}>
                    <div className="flex justify-between items-start">
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-800 text-[15px] truncate">{expense.description}</h3>
                        <p className="text-xs text-slate-400 mt-1">دفعها: {payerNames}</p>
                      </div>
                      <div className="text-left shrink-0 mr-3">
                        <p className="text-lg font-bold text-blue-600">{expense.amount}</p>
                        <p className="text-[10px] text-slate-400">{expense.date}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      
      {/* FAB */}
      <button onClick={() => navigate(`/expenses/add?group=${id}`)}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 h-13 px-7 rounded-full shadow-xl flex items-center justify-center gap-2 active:scale-90 transition-transform z-50 text-white font-bold text-sm"
        style={{ background: 'linear-gradient(135deg, #1e3a5f, #2563EB)', boxShadow: '0 8px 24px rgba(37,99,235,0.4)' }}
        data-testid="add-expense-fab">
        <Plus size={18} /> إضافة مصروف
      </button>

      {/* Add Member Modal */}
      {showAddMember && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" data-testid="add-member-modal">
          <div className="max-w-md w-full bg-white rounded-t-3xl shadow-2xl anim-slide-bottom">
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mt-3" />
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <button onClick={() => { setShowAddMember(false); setSearchEmail(''); setSearchResults([]); }} className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center" data-testid="close-add-member-modal">
                  <X size={18} className="text-slate-500" />
                </button>
                <h2 className="text-lg font-bold text-slate-900">إضافة عضو</h2>
                <div className="w-9" />
              </div>
              
              <div className="relative mb-4">
                <Search size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="text" value={searchEmail} onChange={(e) => handleSearch(e.target.value)}
                  className="input-styled pr-11 text-sm" placeholder="ابحث بالاسم أو البريد..." autoFocus data-testid="search-member-input" />
              </div>

              <div className="max-h-56 overflow-y-auto space-y-2">
                {searching && <div className="text-center py-6"><div className="w-8 h-8 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin mx-auto" /></div>}
                {searchResults.map((u) => (
                  <div key={u.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl" data-testid={`search-result-${u.id}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">{u.name?.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-sm">{u.name}</p>
                        <p className="text-[10px] text-slate-400">{u.email}</p>
                      </div>
                    </div>
                    <button onClick={() => handleAddMember(u.email)} disabled={adding}
                      className="h-9 px-4 rounded-xl font-semibold text-xs text-white active:scale-90 transition-transform disabled:opacity-50"
                      style={{ background: 'linear-gradient(135deg, #1e3a5f, #2563EB)' }}
                      data-testid={`add-member-${u.id}`}>
                      {adding ? '...' : 'إضافة'}
                    </button>
                  </div>
                ))}
                {searchEmail.length >= 2 && searchResults.length === 0 && !searching && (
                  <p className="text-center text-slate-400 py-6 text-sm">لا توجد نتائج</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GroupDetails;
