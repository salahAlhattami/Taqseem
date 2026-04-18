import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { X, Camera, Upload, ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const ScanReceipt = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await axios.post(`${API_URL}/api/expenses/scan-receipt`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data);
      toast.success('تم مسح الإيصال');
    } catch { toast.error('فشل مسح الإيصال'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col sm:shadow-2xl overflow-hidden" data-testid="scan-receipt-screen">
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center active:scale-90 transition-transform" data-testid="close-scan-receipt">
          <X size={20} className="text-slate-600" />
        </button>
        <h1 className="text-lg font-bold text-slate-900">مسح إيصال</h1>
        <div className="w-10" />
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {loading ? (
          <div className="text-center anim-fade-scale">
            <div className="w-20 h-20 rounded-full mx-auto mb-5 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #dbeafe, #ede9fe)' }}>
              <div className="w-10 h-10 border-3 border-blue-400/30 border-t-blue-600 rounded-full animate-spin" />
            </div>
            <p className="text-slate-600 font-semibold">جاري مسح الإيصال بالذكاء الاصطناعي...</p>
          </div>
        ) : result ? (
          <div className="w-full anim-fade-up">
            <div className="card-elevated p-6 mb-6" style={{ borderRight: '4px solid #10b981' }}>
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle size={22} className="text-emerald-500" />
                <h2 className="text-lg font-bold text-slate-800">تم المسح بنجاح</h2>
              </div>
              <div className="space-y-3">
                <div><p className="text-[11px] text-slate-400 font-semibold">المبلغ</p><p className="text-2xl font-bold text-slate-800">{result.amount} ر.س</p></div>
                <div><p className="text-[11px] text-slate-400 font-semibold">الوصف</p><p className="text-base text-slate-700">{result.description}</p></div>
                <div><p className="text-[11px] text-slate-400 font-semibold">التاريخ</p><p className="text-base text-slate-700">{result.date}</p></div>
              </div>
            </div>
            <button onClick={() => navigate('/expenses/add', { state: { scannedData: result } })}
              className="btn-primary flex items-center justify-center gap-2 mb-3" data-testid="use-scanned-data-btn">
              استخدام هذه البيانات <ArrowLeft size={18} />
            </button>
            <button onClick={() => setResult(null)} className="w-full h-12 rounded-full text-slate-500 font-semibold text-sm hover:bg-slate-50 transition-colors">
              مسح إيصال آخر
            </button>
          </div>
        ) : (
          <div className="text-center anim-fade-scale">
            <div className="w-32 h-32 rounded-3xl mx-auto mb-6 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #dbeafe, #e0e7ff)' }}>
              <Camera size={56} className="text-blue-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">ارفع صورة الإيصال</h2>
            <p className="text-slate-400 text-sm mb-8 max-w-[220px] mx-auto">سيتم استخراج المبلغ والتفاصيل تلقائياً بالذكاء الاصطناعي</p>
            <label className="btn-primary flex items-center justify-center gap-2 cursor-pointer">
              <Upload size={18} /> اختر صورة
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" data-testid="receipt-upload-input" />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScanReceipt;
