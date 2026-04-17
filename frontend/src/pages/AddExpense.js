import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { X, Check } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const AddExpense = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedGroup = searchParams.get('group');
  const { user, token } = useAuth();
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [formData, setFormData] = useState({
    group_id: preselectedGroup || '',
    description: '',
    amount: '',
    split_type: 'equal'
  });
  const [selectedPayers, setSelectedPayers] = useState({});
  const [customSplits, setCustomSplits] = useState({});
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
      const initialGroupId = preselectedGroup || (response.data.length > 0 ? response.data[0].id : '');
      if (initialGroupId) {
        setFormData(prev => ({ ...prev, group_id: initialGroupId }));
        const grp = response.data.find(g => g.id === initialGroupId);
        if (grp) {
          setSelectedGroup(grp);
          initPayers(grp);
        }
      }
    } catch (error) {
      toast.error('فشل تحميل المجموعات');
    }
  };

  const initPayers = (grp) => {
    const payers = {};
    if (user) {
      payers[user.id] = true;
    }
    setSelectedPayers(payers);

    const splits = {};
    grp.members.forEach(m => { splits[m.id] = ''; });
    setCustomSplits(splits);
  };

  const handleGroupChange = (groupId) => {
    setFormData(prev => ({ ...prev, group_id: groupId }));
    const grp = groups.find(g => g.id === groupId);
    setSelectedGroup(grp);
    if (grp) initPayers(grp);
  };

  const togglePayer = (memberId) => {
    setSelectedPayers(prev => {
      const next = { ...prev };
      if (next[memberId]) {
        delete next[memberId];
      } else {
        next[memberId] = true;
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.group_id) {
      toast.error('الرجاء اختيار مجموعة');
      return;
    }

    const payerIds = Object.keys(selectedPayers);
    if (payerIds.length === 0) {
      toast.error('الرجاء اختيار دافع واحد على الأقل');
      return;
    }

    setLoading(true);
    try {
      const amount = parseFloat(formData.amount);
      const payerAmount = amount / payerIds.length;
      const payers = payerIds.map(id => ({ user_id: id, amount: payerAmount }));

      let split_details;
      if (formData.split_type === 'equal') {
        const splitAmount = amount / selectedGroup.members.length;
        split_details = selectedGroup.members.map(member => ({
          user_id: member.id,
          amount: splitAmount
        }));
      } else {
        split_details = selectedGroup.members
          .filter(m => customSplits[m.id] && parseFloat(customSplits[m.id]) > 0)
          .map(member => ({
            user_id: member.id,
            amount: parseFloat(customSplits[member.id])
          }));
        
        if (split_details.length === 0) {
          toast.error('الرجاء إدخال مبالغ التقسيم');
          setLoading(false);
          return;
        }
      }

      await axios.post(`${API_URL}/api/expenses`, {
        group_id: formData.group_id,
        description: formData.description,
        amount,
        payers,
        paid_by: payerIds[0],
        split_type: formData.split_type,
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
      
      <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-5 overflow-y-auto pb-8">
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
            onChange={(e) => handleGroupChange(e.target.value)}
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

        {selectedGroup && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">دُفع بواسطة <span className="text-slate-400 font-normal">(يمكنك اختيار أكثر من شخص)</span></label>
            <div className="space-y-2">
              {selectedGroup.members.map((member) => {
                const isSelected = !!selectedPayers[member.id];
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => togglePayer(member.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border-2 transition-all active:scale-[0.98] ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-slate-200 bg-white'
                    }`}
                    data-testid={`payer-${member.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isSelected ? 'bg-blue-600' : 'bg-slate-100'
                      }`}>
                        {isSelected ? (
                          <Check size={20} className="text-white" />
                        ) : (
                          <span className="text-lg font-bold text-slate-400">{member.name?.charAt(0)}</span>
                        )}
                      </div>
                      <span className={`font-semibold ${isSelected ? 'text-blue-900' : 'text-slate-700'}`}>
                        {member.name}
                        {member.id === user?.id && <span className="text-sm text-slate-400 mr-2">(أنا)</span>}
                      </span>
                    </div>
                    {isSelected && Object.keys(selectedPayers).length > 1 && formData.amount && (
                      <span className="text-sm font-bold text-blue-600">
                        {(parseFloat(formData.amount) / Object.keys(selectedPayers).length).toFixed(2)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        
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

        {formData.split_type === 'custom' && selectedGroup && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">مبلغ كل عضو</label>
            <div className="space-y-2">
              {selectedGroup.members.map((member) => (
                <div key={member.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0">
                    <span className="text-lg font-bold text-slate-600">{member.name?.charAt(0)}</span>
                  </div>
                  <span className="font-semibold text-slate-700 w-20 shrink-0 truncate">{member.name}</span>
                  <input
                    type="number"
                    step="0.01"
                    value={customSplits[member.id] || ''}
                    onChange={(e) => setCustomSplits(prev => ({ ...prev, [member.id]: e.target.value }))}
                    className="h-12 flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
                    placeholder="0.00"
                    data-testid={`custom-split-${member.id}`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
        
        <button
          type="submit"
          disabled={loading}
          className="h-14 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-lg hover:opacity-90 transition-all active:scale-[0.98] w-full mt-4 disabled:opacity-50"
          data-testid="add-expense-submit-btn"
        >
          {loading ? 'جاري الإضافة...' : 'إضافة المصروف'}
        </button>
      </form>
    </div>
  );
};

export default AddExpense;
