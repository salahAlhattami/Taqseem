import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });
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

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col" data-testid="register-screen">
      <div className="brand-gradient h-48 flex items-center justify-center">
        <h1 className="text-4xl font-bold text-white">حساب جديد</h1>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">الاسم</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
            placeholder="أحمد محمد"
            required
            data-testid="register-name-input"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">البريد الإلكتروني</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
            placeholder="ahmed@example.com"
            required
            data-testid="register-email-input"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">رقم الجوال</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
            placeholder="+966501234567"
            required
            data-testid="register-phone-input"
          />
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">كلمة المرور</label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="h-14 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-base"
            placeholder="••••••••"
            required
            minLength={6}
            data-testid="register-password-input"
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="h-14 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-lg hover:opacity-90 transition-all active:scale-[0.98] w-full mt-6 disabled:opacity-50"
          data-testid="register-submit-btn"
        >
          {loading ? 'جاري التسجيل...' : 'إنشاء حساب'}
        </button>
        
        <p className="text-center text-slate-600 mt-4">
          لديك حساب؟{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-blue-600 font-bold"
            data-testid="register-login-link"
          >
            تسجيل الدخول
          </button>
        </p>
      </form>
    </div>
  );
};

export default Register;