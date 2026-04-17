import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { X } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const groupIcons = [
  { icon: '🏠', label: 'شقة' },
  { icon: '✈️', label: 'رحلة' },
  { icon: '🍽️', label: 'طعام' },
  { icon: '🚗', label: 'سيارة' },
  { icon: '🎉', label: 'حفلة' },
  { icon: '🛒', label: 'تسوق' },
  { icon: '⚽', label: 'رياضة' },
  { icon: '💼', label: 'عمل' },
];

const currencies = [
  { code: 'SAR', label: 'ر.س', name: 'ريال سعودي' },
  { code: 'AED', label: 'د.إ', name: 'درهم إماراتي' },
  { code: 'USD', label: '$', name: 'دولار أمريكي' },
  { code: 'EUR', label: '€', name: 'يورو' },
];

const CreateGroup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    icon: '🏠',
    currency: 'SAR'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('الرجاء إدخال اسم المجموعة');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/groups`, formData);
      toast.success('تم إنشاء المجموعة بنجاح');
      navigate(`/groups/${response.data.id}`);
    } catch (error) {
      toast.error('فشل إنشاء المجموعة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col" data-testid="create-group-screen">
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <button onClick={() => navigate(-1)} data-testid="close-create-group">
          <X size={24} className="text-slate-700" />
        </button>
        <h1 className="text-xl font-bold text-slate-900">مجموعة جديدة</h1>
        <div className="w-6"></div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">اسم المجموعة</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
            placeholder="مثال: رحلة دبي، شقة الرياض"
            required
            data-testid="group-name-input"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">الأيقونة</label>
          <div className="grid grid-cols-4 gap-3">
            {groupIcons.map(({ icon, label }) => (
              <button
                key={icon}
                type="button"
                onClick={() => setFormData({ ...formData, icon })}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all active:scale-95 ${
                  formData.icon === icon
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 bg-white'
                }`}
                data-testid={`group-icon-${icon}`}
              >
                <span className="text-2xl">{icon}</span>
                <span className="text-xs text-slate-600">{label}</span>
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-3">العملة</label>
          <div className="grid grid-cols-2 gap-3">
            {currencies.map(({ code, label, name }) => (
              <button
                key={code}
                type="button"
                onClick={() => setFormData({ ...formData, currency: code })}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all active:scale-95 ${
                  formData.currency === code
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 bg-white'
                }`}
                data-testid={`currency-${code}`}
              >
                <span className="text-xl font-bold text-slate-900">{label}</span>
                <span className="text-sm text-slate-600">{name}</span>
              </button>
            ))}
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="h-14 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-lg hover:opacity-90 transition-all active:scale-[0.98] w-full disabled:opacity-50"
          data-testid="create-group-submit-btn"
        >
          {loading ? 'جاري الإنشاء...' : 'إنشاء المجموعة'}
        </button>
      </form>
    </div>
  );
};

export default CreateGroup;
