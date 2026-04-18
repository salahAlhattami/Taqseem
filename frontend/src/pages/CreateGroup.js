import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { X, Check } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const groupIcons = [
  { icon: '🏠', label: 'شقة' }, { icon: '✈️', label: 'رحلة' },
  { icon: '🍽️', label: 'طعام' }, { icon: '🚗', label: 'سيارة' },
  { icon: '🎉', label: 'حفلة' }, { icon: '🛒', label: 'تسوق' },
  { icon: '⚽', label: 'رياضة' }, { icon: '💼', label: 'عمل' },
];

const currencies = [
  { code: 'SAR', label: 'ر.س', name: 'ريال سعودي' },
  { code: 'AED', label: 'د.إ', name: 'درهم إماراتي' },
  { code: 'USD', label: '$', name: 'دولار أمريكي' },
  { code: 'EUR', label: '€', name: 'يورو' },
];

const CreateGroup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', icon: '🏠', currency: 'SAR' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) { toast.error('الرجاء إدخال اسم المجموعة'); return; }
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/groups`, formData);
      toast.success('تم إنشاء المجموعة');
      navigate(`/groups/${response.data.id}`);
    } catch (error) { toast.error('فشل إنشاء المجموعة'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col sm:shadow-2xl overflow-hidden" data-testid="create-group-screen">
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center active:scale-90 transition-transform" data-testid="close-create-group">
          <X size={20} className="text-slate-600" />
        </button>
        <h1 className="text-lg font-bold text-slate-900">مجموعة جديدة</h1>
        <div className="w-10" />
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div className="anim-fade-up">
          <label className="block text-sm font-semibold text-slate-600 mb-2">اسم المجموعة</label>
          <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="input-styled" placeholder="مثال: رحلة دبي، شقة الرياض" required data-testid="group-name-input" />
        </div>
        
        <div className="anim-fade-up delay-1">
          <label className="block text-sm font-semibold text-slate-600 mb-3">الأيقونة</label>
          <div className="grid grid-cols-4 gap-2.5">
            {groupIcons.map(({ icon, label }) => (
              <button key={icon} type="button" onClick={() => setFormData({ ...formData, icon })}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border-2 transition-all active:scale-90 ${
                  formData.icon === icon ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-slate-100 bg-white'
                }`} data-testid={`group-icon-${icon}`}>
                <span className="text-2xl">{icon}</span>
                <span className="text-[10px] font-semibold text-slate-500">{label}</span>
                {formData.icon === icon && <Check size={14} className="text-blue-600 absolute" />}
              </button>
            ))}
          </div>
        </div>
        
        <div className="anim-fade-up delay-2">
          <label className="block text-sm font-semibold text-slate-600 mb-3">العملة</label>
          <div className="grid grid-cols-2 gap-2.5">
            {currencies.map(({ code, label, name }) => (
              <button key={code} type="button" onClick={() => setFormData({ ...formData, currency: code })}
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all active:scale-95 ${
                  formData.currency === code ? 'border-blue-600 bg-blue-50' : 'border-slate-100 bg-white'
                }`} data-testid={`currency-${code}`}>
                <span className="text-lg font-bold" style={{ color: formData.currency === code ? '#2563EB' : '#64748b' }}>{label}</span>
                <span className="text-xs text-slate-500">{name}</span>
              </button>
            ))}
          </div>
        </div>
        
        <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2" data-testid="create-group-submit-btn">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'إنشاء المجموعة'}
        </button>
      </form>
    </div>
  );
};

export default CreateGroup;
