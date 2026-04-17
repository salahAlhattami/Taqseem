import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { X } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const AddExpense = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [groups, setGroups] = useState([]);
  const [formData, setFormData] = useState({
    group_id: '',
    description: '',
    amount: '',
    split_type: 'equal'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchGroups();
  }, [token, navigate]);

  const fetchGroups = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/groups`);
      setGroups(response.data);
      if (response.data.length > 0) {
        setFormData(prev => ({ ...prev, group_id: response.data[0].id }));
      }
    } catch (error) {
      toast.error('فشل تحميل المجموعات');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.group_id) {
      toast.error('الرجاء اختيار مجموعة');
      return;
    }

    setLoading(true);
    try {
      const group = groups.find(g => g.id === formData.group_id);
      const amount = parseFloat(formData.amount);
      const splitAmount = amount / group.members.length;
      
      const split_details = group.members.map(member => ({
        user_id: member.id,
        amount: splitAmount
      }));

      await axios.post(`${API_URL}/api/expenses`, {
        ...formData,
        amount,
        paid_by: user.id,
        split_details
      });
      
      toast.success('تم إضافة المصروف');
      navigate('/home');
    } catch (error) {
      toast.error('فشل إضافة المصروف');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col" data-testid="add-expense-screen">
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <button onClick={() => navigate(-1)} data-testid="close-add-expense">
          <X size={24} className="text-slate-700" />
        </button>
        <h1 className="text-xl font-bold text-slate-900">مصروف جديد</h1>
        <div className="w-6"></div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-4 overflow-y-auto">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">المبلغ</label>
          <input
            type="number"
            step="0.01"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
            placeholder="0.00"
            required
            data-testid="expense-amount-input"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">الوصف</label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
            placeholder="عشاء، بقالة، إلخ..."
            required
            data-testid="expense-description-input"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">المجموعة</label>
          <select
            value={formData.group_id}
            onChange={(e) => setFormData({ ...formData, group_id: e.target.value })}
            className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
            required
            data-testid="expense-group-select"
          >
            <option value="">اختر مجموعة</option>
            {groups.map(group => (
              <option key={group.id} value={group.id}>{group.icon} {group.name}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">طريقة التقسيم</label>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, split_type: 'equal' })}
              className={`flex-1 h-12 rounded-xl font-bold transition-all ${
                formData.split_type === 'equal'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
              data-testid="split-equal-btn"
            >
              بالتساوي
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, split_type: 'custom' })}
              className={`flex-1 h-12 rounded-xl font-bold transition-all ${
                formData.split_type === 'custom'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
              data-testid="split-custom-btn"
            >
              مخصص
            </button>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="h-14 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-lg hover:opacity-90 transition-all active:scale-[0.98] w-full mt-6 disabled:opacity-50"
          data-testid="add-expense-submit-btn"
        >
          {loading ? 'جاري الإضافة...' : 'إضافة المصروف'}
        </button>
      </form>
    </div>
  );
};

export default AddExpense;