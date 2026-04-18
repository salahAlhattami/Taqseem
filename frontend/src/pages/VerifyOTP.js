import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '../components/ui/input-otp';
import { ShieldCheck, RotateCw } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const VerifyOTP = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const phone = location.state?.phone || '';
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (otp.length !== 4) { toast.error('الرجاء إدخال رمز مكون من 4 أرقام'); return; }
    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/auth/verify-otp`, { phone, otp_code: otp });
      toast.success('تم التحقق بنجاح');
      navigate('/home');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'رمز غير صحيح');
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    try {
      const response = await axios.post(`${API_URL}/api/auth/send-otp`, { phone });
      toast.success(`تم إرسال الرمز: ${response.data.otp}`);
    } catch (error) { toast.error('فشل إرسال الرمز'); }
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] flex flex-col sm:shadow-2xl sm:rounded-3xl sm:my-4 overflow-hidden" style={{ background: 'linear-gradient(180deg, #0f2137 0%, #132f4c 35%, #f8fafc 35.1%)' }} data-testid="verify-otp-screen">
      <div className="px-6 pt-10 pb-12 text-center">
        <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center anim-fade-scale" style={{ background: 'linear-gradient(135deg, #2563EB, #5b9bd5)' }}>
          <ShieldCheck size={40} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white anim-fade-up delay-1">التحقق من الهاتف</h1>
        <p className="text-blue-200/70 mt-2 anim-fade-up delay-2">
          أدخل الرمز المرسل إلى <span className="font-bold text-white block mt-1" dir="ltr">{phone}</span>
        </p>
      </div>
      
      <div className="flex-1 bg-slate-50 rounded-t-[2rem] px-6 pt-10 pb-4 flex flex-col items-center -mt-4">
        <div className="mb-10 anim-fade-up delay-3" dir="ltr">
          <InputOTP maxLength={4} value={otp} onChange={setOtp} data-testid="otp-input">
            <InputOTPGroup className="gap-3">
              <InputOTPSlot index={0} className="w-16 h-16 text-2xl font-bold rounded-2xl border-2 border-slate-200 focus:border-blue-600" />
              <InputOTPSlot index={1} className="w-16 h-16 text-2xl font-bold rounded-2xl border-2 border-slate-200 focus:border-blue-600" />
              <InputOTPSlot index={2} className="w-16 h-16 text-2xl font-bold rounded-2xl border-2 border-slate-200 focus:border-blue-600" />
              <InputOTPSlot index={3} className="w-16 h-16 text-2xl font-bold rounded-2xl border-2 border-slate-200 focus:border-blue-600" />
            </InputOTPGroup>
          </InputOTP>
        </div>
        
        <button onClick={handleVerify} disabled={loading || otp.length !== 4}
          className="btn-primary flex items-center justify-center gap-2 mb-5 anim-fade-up delay-4" data-testid="verify-otp-submit-btn">
          {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'تأكيد الرمز'}
        </button>
        
        <button onClick={handleResend} className="flex items-center gap-2 text-blue-600 font-semibold text-sm anim-fade-up delay-5" data-testid="resend-otp-btn">
          <RotateCw size={16} />
          إعادة إرسال الرمز
        </button>
      </div>
    </div>
  );
};

export default VerifyOTP;
