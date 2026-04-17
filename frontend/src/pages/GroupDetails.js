import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ChevronRight, Plus } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const GroupDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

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
          <h2 className="text-lg font-bold text-slate-900 mb-3">مساهمات الأعضاء</h2>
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
                const payer = group.members.find(m => m.id === expense.paid_by);
                return (
                  <div
                    key={expense.id}
                    className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4"
                    data-testid={`expense-${expense.id}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-slate-900 text-lg">{expense.description}</h3>
                        <p className="text-sm text-slate-500">دفعها: {payer?.name || 'غير معروف'}</p>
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
        onClick={() => navigate('/expenses/add')}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 h-14 px-8 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-xl hover:opacity-90 transition-all active:scale-95 flex items-center gap-2"
        data-testid="add-expense-fab"
      >
        <Plus size={20} />
        إضافة مصروف
      </button>
    </div>
  );
};

export default GroupDetails;