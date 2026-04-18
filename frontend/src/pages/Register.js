import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { User, Mail, Phone, Lock, ArrowLeft } from 'lucide-react';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_bill-share-19/artifacts/8c9odmir_%D8%B4%D8%B9%D8%A7%D8%B1%20%D8%AA%D9%82%D8%B3%D9%8A%D9%85.png';
const API_URL = process.env.REACT_APP_BACKEND_URL;

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/register`, formData);
      login(response.data.token, response.data.user);
      await axios.post(`${API_URL}/api/auth/send-otp`, { phone: formData.phone });
      toast.success('تم إرسال رمز التحقق');
      navigate('/verify-otp', { state: { phone: formData.phone } });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'حدث خطأ في التسجيل');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: 'name', label: 'الاسم الكامل', type: 'text', icon: User, placeholder: 'أحمد محمد' },
    { key: 'email', label: 'البريد الإلكتروني', type: 'email', icon: Mail, placeholder: 'ahmed@example.com' },
    { key: 'phone', label: 'رقم الجوال', type: 'tel', icon: Phone, placeholder: '+966501234567' },
    { key: 'password', label: 'كلمة المرور', type: 'password', icon: Lock, placeholder: '6 أحرف على الأقل' },
  ];

  return (
    <div className="max-w-md mx-auto h-[100dvh] flex flex-col sm:shadow-2xl sm:rounded-3xl sm:my-4 overflow-hidden" style={{ background: 'linear-gradient(180deg, #0f2137 0%, #132f4c 35%, #f8fafc 35.1%)' }} data-testid="register-screen">
      {/* Header */}
      <div className="px-6 pt-8 pb-10 text-center">
        <img src={LOGO_URL} alt="تقسيم" className="w-16 h-16 object-contain mx-auto mb-3 anim-fade-scale" />
        <h1 className="text-3xl font-bold text-white anim-fade-up delay-1">حساب جديد</h1>
        <p className="text-blue-200/70 mt-1 anim-fade-up delay-2">انضم لتقسيم المصاريف مع أصدقائك</p>
      </div>
      
      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 bg-slate-50 rounded-t-[2rem] px-6 pt-6 pb-4 space-y-4 overflow-y-auto -mt-4">
        {fields.map(({ key, label, type, icon: Icon, placeholder }, i) => (
          <div key={key} className={`anim-fade-up delay-${i + 2}`}>
            <label className="block text-sm font-semibold text-slate-600 mb-1.5 mr-1">{label}</label>
            <div className="relative">
              <Icon size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={type}
                value={formData[key]}
                onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                className="input-styled pr-11"
                placeholder={placeholder}
                required
                minLength={key === 'password' ? 6 : undefined}
                data-testid={`register-${key}-input`}
              />
            </div>
          </div>
        ))}
        
        <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2 !mt-6" data-testid="register-submit-btn">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>إنشاء حساب</span><ArrowLeft size={18} /></>}
        </button>
        
        <p className="text-center text-slate-500 text-sm pt-2 pb-4">
          لديك حساب؟{' '}
          <button type="button" onClick={() => navigate('/login')} className="text-blue-600 font-bold" data-testid="register-login-link">
            تسجيل الدخول
          </button>
        </p>
      </form>
    </div>
  );
};

export default Register;
