import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { X, Check, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const AddExpense = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedGroup = searchParams.get('group');
  const { user, token } = useAuth();
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [formData, setFormData] = useState({ group_id: preselectedGroup || '', description: '', amount: '', split_type: 'equal' });
  const [selectedPayers, setSelectedPayers] = useState({});
  const [customSplits, setCustomSplits] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (!token) { navigate('/login'); return; } fetchGroups(); }, [token, navigate]);

  const fetchGroups = async () => {
    try {
      const r = await axios.get(`${API_URL}/api/groups`);
      setGroups(r.data);
      const gid = preselectedGroup || (r.data.length > 0 ? r.data[0].id : '');
      if (gid) { setFormData(p => ({ ...p, group_id: gid })); const g = r.data.find(x => x.id === gid); if (g) { setSelectedGroup(g); initPayers(g); } }
    } catch { toast.error('فشل تحميل المجموعات'); }
  };

  const initPayers = (grp) => {
    setSelectedPayers(user ? { [user.id]: true } : {});
    const s = {}; grp.members.forEach(m => { s[m.id] = ''; }); setCustomSplits(s);
  };

  const handleGroupChange = (gid) => {
    setFormData(p => ({ ...p, group_id: gid }));
    const g = groups.find(x => x.id === gid); setSelectedGroup(g); if (g) initPayers(g);
  };

  const togglePayer = (mid) => {
    setSelectedPayers(p => { const n = { ...p }; if (n[mid]) delete n[mid]; else n[mid] = true; return n; });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.group_id) { toast.error('الرجاء اختيار مجموعة'); return; }
    const payerIds = Object.keys(selectedPayers);
    if (payerIds.length === 0) { toast.error('الرجاء اختيار دافع واحد على الأقل'); return; }
    setLoading(true);
    try {
      const amount = parseFloat(formData.amount);
      const payers = payerIds.map(id => ({ user_id: id, amount: amount / payerIds.length }));
      let split_details;
      if (formData.split_type === 'equal') {
        split_details = selectedGroup.members.map(m => ({ user_id: m.id, amount: amount / selectedGroup.members.length }));
      } else {
        split_details = selectedGroup.members.filter(m => customSplits[m.id] && parseFloat(customSplits[m.id]) > 0).map(m => ({ user_id: m.id, amount: parseFloat(customSplits[m.id]) }));
        if (split_details.length === 0) { toast.error('الرجاء إدخال مبالغ التقسيم'); setLoading(false); return; }
      }
      await axios.post(`${API_URL}/api/expenses`, { group_id: formData.group_id, description: formData.description, amount, payers, paid_by: payerIds[0], split_type: formData.split_type, split_details });
      toast.success('تم إضافة المصروف');
      navigate('/home');
    } catch { toast.error('فشل إضافة المصروف'); }
    finally { setLoading(false); }
  };

  const memberColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col sm:shadow-2xl overflow-hidden" data-testid="add-expense-screen">
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center active:scale-90 transition-transform" data-testid="close-add-expense">
          <X size={20} className="text-slate-600" />
        </button>
        <h1 className="text-lg font-bold text-slate-900">مصروف جديد</h1>
        <div className="w-10" />
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 px-6 pt-5 pb-6 space-y-5 overflow-y-auto">
        {/* Amount */}
        <div className="anim-fade-up">
          <label className="block text-sm font-semibold text-slate-600 mb-1.5">المبلغ</label>
          <div className="relative">
            <input type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="input-styled text-xl font-bold text-center" placeholder="0.00" required data-testid="expense-amount-input" />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">ر.س</span>
          </div>
        </div>
        
        {/* Description */}
        <div className="anim-fade-up delay-1">
          <label className="block text-sm font-semibold text-slate-600 mb-1.5">الوصف</label>
          <input type="text" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="input-styled" placeholder="عشاء، بقالة، إلخ..." required data-testid="expense-description-input" />
        </div>
        
        {/* Group */}
        <div className="anim-fade-up delay-2">
          <label className="block text-sm font-semibold text-slate-600 mb-1.5">المجموعة</label>
          <select value={formData.group_id} onChange={(e) => handleGroupChange(e.target.value)}
            className="input-styled" required data-testid="expense-group-select">
            <option value="">اختر مجموعة</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.icon} {g.name}</option>)}
          </select>
        </div>

        {/* Payers */}
        {selectedGroup && (
          <div className="anim-fade-up delay-3">
            <label className="block text-sm font-semibold text-slate-600 mb-1.5">
              دُفع بواسطة <span className="text-slate-400 font-normal text-xs">(اختر شخص أو أكثر)</span>
            </label>
            <div className="space-y-2">
              {selectedGroup.members.map((member, i) => {
                const isSelected = !!selectedPayers[member.id];
                return (
                  <button key={member.id} type="button" onClick={() => togglePayer(member.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-2xl border-2 transition-all active:scale-[0.98] ${isSelected ? 'border-blue-600 bg-blue-50/50' : 'border-slate-100 bg-white'}`}
                    data-testid={`payer-${member.id}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold transition-all ${isSelected ? '' : '!bg-slate-100 !text-slate-400'}`}
                        style={isSelected ? { background: memberColors[i % memberColors.length] } : {}}>
                        {isSelected ? <Check size={16} /> : member.name?.charAt(0)}
                      </div>
                      <span className={`font-semibold text-sm ${isSelected ? 'text-blue-800' : 'text-slate-600'}`}>
                        {member.name} {member.id === user?.id && <span className="text-xs text-slate-400">(أنا)</span>}
                      </span>
                    </div>
                    {isSelected && Object.keys(selectedPayers).length > 1 && formData.amount && (
                      <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-lg">
                        {(parseFloat(formData.amount) / Object.keys(selectedPayers).length).toFixed(0)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Split Type */}
        <div className="anim-fade-up delay-4">
          <label className="block text-sm font-semibold text-slate-600 mb-2">طريقة التقسيم</label>
          <div className="flex gap-2.5">
            {['equal', 'custom'].map(type => (
              <button key={type} type="button" onClick={() => setFormData({ ...formData, split_type: type })}
                className={`flex-1 h-12 rounded-2xl font-bold text-sm transition-all ${formData.split_type === type ? 'text-white' : 'bg-slate-100 text-slate-600'}`}
                style={formData.split_type === type ? { background: 'linear-gradient(135deg, #1e3a5f, #2563EB)' } : {}}
                data-testid={`split-${type}-btn`}>
                {type === 'equal' ? 'بالتساوي' : 'مخصص'}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Split */}
        {formData.split_type === 'custom' && selectedGroup && (
          <div className="anim-fade-up">
            <label className="block text-sm font-semibold text-slate-600 mb-2">مبلغ كل عضو</label>
            <div className="space-y-2">
              {selectedGroup.members.map((member, i) => (
                <div key={member.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0" style={{ background: memberColors[i % memberColors.length] }}>
                    {member.name?.charAt(0)}
                  </div>
                  <span className="font-semibold text-slate-600 text-sm w-16 shrink-0 truncate">{member.name}</span>
                  <input type="number" step="0.01" value={customSplits[member.id] || ''}
                    onChange={(e) => setCustomSplits(p => ({ ...p, [member.id]: e.target.value }))}
                    className="input-styled !h-11 text-sm" placeholder="0.00" data-testid={`custom-split-${member.id}`} />
                </div>
              ))}
            </div>
          </div>
        )}
        
        <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2 !mt-6" data-testid="add-expense-submit-btn">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>إضافة المصروف</span><ArrowLeft size={18} /></>}
        </button>
      </form>
    </div>
  );
};

export default AddExpense;
