import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { X, Camera, Upload } from 'lucide-react';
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
      toast.success('تم مسح الإيصال بنجاح');
    } catch (error) {
      toast.error('فشل مسح الإيصال');
    } finally {
      setLoading(false);
    }
  };

  const handleUseResult = () => {
    if (result) {
      navigate('/expenses/add', { state: { scannedData: result } });
    }
  };

  return (
    <div className="max-w-md mx-auto h-[100dvh] bg-white flex flex-col" data-testid="scan-receipt-screen">
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <button onClick={() => navigate(-1)} data-testid="close-scan-receipt">
          <X size={24} className="text-slate-700" />
        </button>
        <h1 className="text-xl font-bold text-slate-900">مسح إيصال</h1>
        <div className="w-6"></div>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {loading ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
            <p className="text-slate-600">جاري مسح الإيصال...</p>
          </div>
        ) : result ? (
          <div className="w-full">
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 mb-6">
              <h2 className="text-xl font-bold text-green-900 mb-4">تم المسج بنجاح ✓</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-green-700 font-semibold">المبلغ:</p>
                  <p className="text-2xl font-bold text-green-900">{result.amount} ر.س</p>
                </div>
                <div>
                  <p className="text-sm text-green-700 font-semibold">الوصف:</p>
                  <p className="text-lg text-green-900">{result.description}</p>
                </div>
                <div>
                  <p className="text-sm text-green-700 font-semibold">التاريخ:</p>
                  <p className="text-lg text-green-900">{result.date}</p>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleUseResult}
              className="h-14 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-lg hover:opacity-90 transition-all active:scale-[0.98] w-full mb-3"
              data-testid="use-scanned-data-btn"
            >
              استخدام هذه البيانات
            </button>
            
            <button
              onClick={() => setResult(null)}
              className="h-14 bg-white text-slate-600 border border-slate-200 rounded-full font-bold hover:bg-slate-50 transition-all w-full"
            >
              مسح إيصال آخر
            </button>
          </div>
        ) : (
          <div className="text-center">
            <div className="w-32 h-32 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-6">
              <Camera size={64} className="text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">ارفع صورة الإيصال</h2>
            <p className="text-slate-600 mb-8">سيتم استخراج المبلغ والتفاصيل تلقائياً</p>
            
            <label className="h-14 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-full font-bold shadow-lg hover:opacity-90 transition-all active:scale-[0.98] w-full flex items-center justify-center gap-2 cursor-pointer">
              <Upload size={20} />
              اختر صورة
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
                data-testid="receipt-upload-input"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};

export default ScanReceipt;