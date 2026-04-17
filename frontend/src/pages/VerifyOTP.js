import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../components/ui/input-otp';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const phone = location.state?.phone || '';
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (otp.length !== 4) {
      toast.error('الرجاء إدخال رمز مكون من 4 أرقام');
      return;
    }
    
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/auth/verify-otp`, { phone, otp_code: otp });
      toast.success('تم التحقق بنجاح');
      navigate('/home');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'رمز غير صحيج');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/send-otp`, { phone });
      toast.success(`تم إرسال الرمز: ${response.data.otp}`);
    } catch (error) {
      toast.error('فشل إرسال الرمز');
    }
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col items-center justify-center p-6" data-testid="verify-otp-screen">
      <div className="w-24 h-24 rounded-full brand-gradient flex items-center justify-center mb-6">
        <span className="text-5xl">📱</span>
      </div>
      
      <h1 className="text-3xl font-bold text-slate-900 mb-2">التحقق من الهاتف</h1>
      <p className="text-slate-600 text-center mb-8">
        أدخل الرمز المرسل إلى<br />
        <span className="font-bold text-slate-900">{phone}</span>
      </p>
      
      <div className="mb-8" dir="ltr">
        <InputOTP
          maxLength={4}
          value={otp}
          onChange={setOtp}
          data-testid="otp-input"
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} className="w-16 h-16 text-2xl" />
            <InputOTPSlot index={1} className="w-16 h-16 text-2xl" />
            <InputOTPSlot index={2} className="w-16 h-16 text-2xl" />
            <InputOTPSlot index={3} className="w-16 h-16 text-2xl" />
          </InputOTPGroup>
        </InputOTP>
      </div>
      
      <button
        onClick={handleVerify}
        disabled={loading || otp.length !== 4}
        className="h-14 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-lg hover:opacity-90 transition-all active:scale-[0.98] w-full mb-4 disabled:opacity-50"
        data-testid="verify-otp-submit-btn"
      >
        {loading ? 'جاري التحقق...' : 'تحقق'}
      </button>
      
      <button
        onClick={handleResend}
        className="text-blue-600 font-bold"
        data-testid="resend-otp-btn"
      >
        إعادة إرسال الرمز
      </button>
    </div>
  );
};

export default VerifyOTP;