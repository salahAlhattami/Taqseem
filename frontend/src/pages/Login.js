import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { Mail, Lock, ArrowLeft } from 'lucide-react';

const LOGO_URL = 'https://customer-assets.emergentagent.com/job_bill-share-19/artifacts/8c9odmir_%D8%B4%D8%B9%D8%A7%D8%B1%20%D8%AA%D9%82%D8%B3%D9%8A%D9%85.png';
const API_URL = process.env.REACT_APP_BACKEND_URL;

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, formData);
      login(response.data.token, response.data.user);
      toast.success('مرحباً بعودتك!');
      navigate('/home');
    } catch (error) {
      toast.error('بيانات دخول غير صحيحة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] flex flex-col sm:shadow-2xl sm:rounded-3xl sm:my-4 overflow-hidden" style={{ background: 'linear-gradient(180deg, #0f2137 0%, #132f4c 40%, #f8fafc 40.1%)' }} data-testid="login-screen">
      {/* Header */}
      <div className="px-6 pt-10 pb-14 text-center">
        <img src={LOGO_URL} alt="تقسيم" className="w-20 h-20 object-contain mx-auto mb-4 anim-fade-scale" />
        <h1 className="text-3xl font-bold text-white anim-fade-up delay-1">مرحباً بعودتك</h1>
        <p className="text-blue-200/70 mt-2 anim-fade-up delay-2">سجّل دخولك لإدارة مصاريفك</p>
      </div>
      
      {/* Form */}
      <form onSubmit={handleSubmit} className="flex-1 bg-slate-50 rounded-t-[2rem] px-6 pt-8 pb-4 space-y-5 -mt-4">
        <div className="anim-fade-up delay-2">
          <label className="block text-sm font-semibold text-slate-600 mb-1.5 mr-1">البريد الإلكتروني</label>
          <div className="relative">
            <Mail size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="input-styled pr-11" placeholder="ahmed@example.com" required data-testid="login-email-input" />
          </div>
        </div>
        
        <div className="anim-fade-up delay-3">
          <label className="block text-sm font-semibold text-slate-600 mb-1.5 mr-1">كلمة المرور</label>
          <div className="relative">
            <Lock size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="input-styled pr-11" placeholder="كلمة المرور" required data-testid="login-password-input" />
          </div>
        </div>
        
        <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2 !mt-8" data-testid="login-submit-btn">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>تسجيل الدخول</span><ArrowLeft size={18} /></>}
        </button>
        
        <p className="text-center text-slate-500 text-sm pt-3">
          ليس لديك حساب؟{' '}
          <button type="button" onClick={() => navigate('/register')} className="text-blue-600 font-bold" data-testid="login-register-link">
            إنشاء حساب جديد
          </button>
        </p>
      </form>
    </div>
  );
};

export default Login;
