import React, { useState, useRef, useEffect } from 'react';
import { Upload, Mic, FileText, Loader2, CheckCircle2, PenLine, Store, IndianRupee, Calendar, Tag, Plus, Camera, X } from 'lucide-react';
import { parseReceiptImage, parseVoiceExpense } from '../lib/gemini';
import { Expense } from '../types';

const CATEGORIES = ['Food', 'Travel', 'Shopping', 'Entertainment', 'Bills', 'Others'];

interface AddExpenseProps {
  onAdd: (expense: Omit<Expense, 'id' | 'userId'>) => void;
}

export default function AddExpense({ onAdd }: AddExpenseProps) {
  const [uploadingSource, setUploadingSource] = useState<'file' | 'camera' | null>(null);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualData, setManualData] = useState({
    merchant: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Food'
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const merchantInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (showManualForm && merchantInputRef.current) {
      merchantInputRef.current.focus();
    }
  }, [showManualForm]);

  // Clean up camera on unmount
  useEffect(() => {
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setIsCameraOpen(true);
    setCameraError('');
    setShowManualForm(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setCameraError('Could not access camera. Please ensure permissions are granted.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const captureImage = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Get base64 string
    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    const base64String = dataUrl.split(',')[1];
    
    stopCamera();
    setUploadingSource('camera');
    setSuccessMessage('');
    
    try {
      const parsedData = await parseReceiptImage(base64String, 'image/jpeg');
      
      const safeAmount = typeof parsedData.amount === 'number' 
        ? parsedData.amount 
        : parseFloat(String(parsedData.amount || '0').replace(/[^0-9.]/g, '')) || 0;

      onAdd({
        merchant: parsedData.merchant || 'Unknown Merchant',
        amount: safeAmount,
        date: parsedData.date || new Date().toISOString().split('T')[0],
        category: parsedData.category || 'Others',
        source: parsedData.source || 'receipt',
        items: parsedData.items || [],
        transactionId: parsedData.transactionId,
      });
      
      setSuccessMessage(`Successfully added ₹${safeAmount} from ${parsedData.merchant || 'Unknown Merchant'}`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error("Error processing image:", error);
      alert("Failed to process image. Please try again.");
    } finally {
      setUploadingSource(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, source: 'file' | 'camera') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingSource(source);
    setSuccessMessage('');
    setShowManualForm(false);

    try {
      const base64String = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const parsedData = await parseReceiptImage(base64String, file.type);
      
      const safeAmount = typeof parsedData.amount === 'number' 
        ? parsedData.amount 
        : parseFloat(String(parsedData.amount || '0').replace(/[^0-9.]/g, '')) || 0;

      onAdd({
        merchant: parsedData.merchant || 'Unknown Merchant',
        amount: safeAmount,
        date: parsedData.date || new Date().toISOString().split('T')[0],
        category: parsedData.category || 'Others',
        source: parsedData.source || 'receipt',
        items: parsedData.items || [],
        transactionId: parsedData.transactionId,
      });
      
      setSuccessMessage(`Successfully added ₹${safeAmount} from ${parsedData.merchant || 'Unknown Merchant'}`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error("Error processing image:", error);
      alert("Failed to process image. Please try again.");
    } finally {
      setUploadingSource(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const startVoiceRecording = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    setShowManualForm(false);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
      setSuccessMessage('');
    };

    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsRecording(false);
      setIsProcessingVoice(true);
      
      try {
        const parsedData = await parseVoiceExpense(transcript);
        
        const safeAmount = typeof parsedData.amount === 'number' 
          ? parsedData.amount 
          : parseFloat(String(parsedData.amount || '0').replace(/[^0-9.]/g, '')) || 0;

        onAdd({
          merchant: parsedData.merchant || 'Voice Entry',
          amount: safeAmount,
          date: parsedData.date || new Date().toISOString().split('T')[0],
          category: parsedData.category || 'Others',
          source: 'voice',
        });
        
        setSuccessMessage(`Successfully added ₹${safeAmount} for ${parsedData.category || 'Others'}`);
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (error) {
        console.error("Error processing voice:", error);
        alert("Failed to process voice input.");
      } finally {
        setIsProcessingVoice(false);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsRecording(false);
      alert("Error recording voice. Please try again.");
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeAmount = parseFloat(manualData.amount) || 0;
    onAdd({
      merchant: manualData.merchant || 'Unknown Merchant',
      amount: safeAmount,
      date: manualData.date,
      category: manualData.category,
      source: 'manual',
    });
    setSuccessMessage(`Successfully added ₹${safeAmount} for ${manualData.merchant}`);
    setTimeout(() => setSuccessMessage(''), 3000);
    setShowManualForm(false);
    setManualData({
      merchant: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      category: 'Food'
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card-neon p-6 sm:p-10 rounded-2xl text-center">
        <h2 className="text-2xl sm:text-4xl font-black text-[#00E5FF] highlight-neon mb-3 uppercase tracking-wider">Smart Input</h2>
        <p className="text-xs sm:text-sm font-mono text-[#E0E0E0] tracking-[0.2em] uppercase mb-8">Upload a receipt, use your voice, or enter manually.</p>

        {successMessage && (
          <div className="mb-8 p-4 bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-[#00E5FF] rounded-lg flex items-center justify-center space-x-3 text-sm font-mono shadow-[0_0_15px_rgba(0,229,255,0.2)]">
            <CheckCircle2 className="w-5 h-5" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {/* Image Upload */}
          <div 
            className={`relative border border-[#00E5FF]/30 rounded-xl p-5 sm:p-8 flex flex-col items-center justify-center transition-all duration-300
              ${uploadingSource === 'file' ? 'bg-[#00E5FF]/10' : 'bg-[#030A0F] hover:border-[#00E5FF] hover:shadow-[0_0_15px_rgba(0,229,255,0.2)] hover:bg-[#00E5FF]/20 cursor-pointer'}`}
            onClick={() => !uploadingSource && !isProcessingVoice && fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={(e) => handleFileUpload(e, 'file')}
              disabled={!!uploadingSource || isProcessingVoice}
            />
            {uploadingSource === 'file' ? (
              <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-[#00E5FF] animate-spin mb-3 sm:mb-4" />
            ) : (
              <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-[#00E5FF] mb-3 sm:mb-4 group-hover:text-[#FFFFFF]" />
            )}
            <h3 className="font-bold text-[#FFFFFF] text-xs sm:text-sm tracking-widest uppercase">Upload Receipt</h3>
            <p className="text-[10px] sm:text-xs text-[#E0E0E0]/70 font-mono mt-2">JPG, PNG, PDF</p>
          </div>

          {/* Camera Scan */}
          <div 
            className={`relative border border-[#00E5FF]/30 rounded-xl p-5 sm:p-8 flex flex-col items-center justify-center transition-all duration-300
              ${uploadingSource === 'camera' || isCameraOpen ? 'bg-[#00E5FF]/10' : 'bg-[#030A0F] hover:border-[#00E5FF] hover:shadow-[0_0_15px_rgba(0,229,255,0.2)] hover:bg-[#00E5FF]/20 cursor-pointer'}`}
            onClick={() => !uploadingSource && !isProcessingVoice && startCamera()}
          >
            {uploadingSource === 'camera' ? (
              <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-[#00E5FF] animate-spin mb-3 sm:mb-4" />
            ) : (
              <Camera className="w-8 h-8 sm:w-10 sm:h-10 text-[#00E5FF] mb-3 sm:mb-4 group-hover:text-[#FFFFFF]" />
            )}
            <h3 className="font-bold text-[#FFFFFF] text-xs sm:text-sm tracking-widest uppercase">Scan</h3>
            <p className="text-[10px] sm:text-xs text-[#E0E0E0]/70 font-mono mt-2">Camera</p>
          </div>

          {/* Voice Input */}
          <div 
            className={`relative border border-[#00E5FF]/30 rounded-xl p-5 sm:p-8 flex flex-col items-center justify-center transition-all duration-300
              ${isRecording ? 'border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.3)] bg-[#00E5FF]/20' : isProcessingVoice ? 'bg-[#00E5FF]/10' : 'bg-[#030A0F] hover:border-[#00E5FF] hover:shadow-[0_0_15px_rgba(0,229,255,0.2)] hover:bg-[#00E5FF]/20 cursor-pointer'}`}
            onClick={() => !uploadingSource && !isProcessingVoice && !isRecording && startVoiceRecording()}
          >
            {isRecording ? (
              <Mic className="w-8 h-8 sm:w-10 sm:h-10 text-[#00E5FF] mb-3 sm:mb-4 animate-pulse" />
            ) : isProcessingVoice ? (
              <Loader2 className="w-8 h-8 sm:w-10 sm:h-10 text-[#00E5FF] animate-spin mb-3 sm:mb-4" />
            ) : (
              <Mic className="w-8 h-8 sm:w-10 sm:h-10 text-[#00E5FF] mb-3 sm:mb-4 group-hover:text-[#FFFFFF]" />
            )}
            <h3 className="font-bold text-[#FFFFFF] text-xs sm:text-sm tracking-widest uppercase">
              {isRecording ? 'Listening...' : 'Voice Input'}
            </h3>
            <p className="text-[10px] sm:text-xs text-[#E0E0E0]/70 font-mono mt-2">"Spent 200 on food"</p>
          </div>

          {/* Manual Entry */}
          <div 
            className={`relative border rounded-xl p-5 sm:p-8 flex flex-col items-center justify-center transition-all duration-300
              ${showManualForm ? 'border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.2)] bg-[#00E5FF]/10' : 'border-[#00E5FF]/30 bg-[#030A0F] hover:border-[#00E5FF] hover:shadow-[0_0_15px_rgba(0,229,255,0.2)] hover:bg-[#00E5FF]/20 cursor-pointer'}`}
            onClick={() => !uploadingSource && !isProcessingVoice && !isRecording && setShowManualForm(!showManualForm)}
          >
            <PenLine className="w-8 h-8 sm:w-10 sm:h-10 text-[#00E5FF] mb-3 sm:mb-4 group-hover:text-[#FFFFFF]" />
            <h3 className="font-bold text-[#FFFFFF] text-xs sm:text-sm tracking-widest uppercase">Manual Entry</h3>
            <p className="text-[10px] sm:text-xs text-[#E0E0E0]/70 font-mono mt-2">Type it yourself</p>
          </div>
        </div>

        {/* Manual Entry Form */}
        {showManualForm && (
          <div className="mt-10 text-left border-t border-[#00E5FF]/20 pt-8 animate-in fade-in slide-in-from-top-4 duration-300">
            <h3 className="text-sm font-mono text-[#00E5FF] tracking-[0.2em] uppercase mb-6">Manual Entry Details</h3>
            <form onSubmit={handleManualSubmit} className="space-y-6 font-mono">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs text-[#E0E0E0] tracking-widest uppercase mb-2">Merchant</label>
                  <div className="relative">
                    <Store className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E0E0E0]/70 w-5 h-5" />
                    <input 
                      ref={merchantInputRef}
                      required 
                      type="text" 
                      value={manualData.merchant} 
                      onChange={e => setManualData({...manualData, merchant: e.target.value})} 
                      className="w-full pl-12 pr-4 py-3 matrix-input rounded-lg" 
                      placeholder="e.g. Starbucks" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#E0E0E0] tracking-widest uppercase mb-2">Amount (₹)</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E0E0E0]/70 w-5 h-5" />
                    <input 
                      required 
                      type="number" 
                      min="0" 
                      step="0.01" 
                      value={manualData.amount} 
                      onChange={e => setManualData({...manualData, amount: e.target.value})} 
                      className="w-full pl-12 pr-4 py-3 matrix-input rounded-lg" 
                      placeholder="e.g. 450" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#E0E0E0] tracking-widest uppercase mb-2">Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E0E0E0]/70 w-5 h-5" />
                    <input 
                      required 
                      type="date" 
                      value={manualData.date} 
                      onChange={e => setManualData({...manualData, date: e.target.value})} 
                      className="w-full pl-12 pr-4 py-3 matrix-input rounded-lg" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#E0E0E0] tracking-widest uppercase mb-3 flex items-center">
                    <Tag className="w-4 h-4 mr-2 text-[#E0E0E0]/70" />
                    Category
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setManualData({...manualData, category: cat})}
                        className={`px-4 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 ${
                          manualData.category === cat
                            ? 'bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF] shadow-[0_0_10px_rgba(0,229,255,0.3)]'
                            : 'bg-transparent text-[#E0E0E0]/70 border border-[#00E5FF]/30 hover:border-[#00E5FF]/50 hover:text-[#00E5FF]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-[#00E5FF]/20">
                <button 
                  type="button" 
                  onClick={() => setShowManualForm(false)} 
                  className="px-6 py-3 text-xs font-bold tracking-widest uppercase text-[#E0E0E0] hover:text-[#00E5FF] hover:bg-[#00E5FF]/10 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="flex items-center px-6 py-3 text-xs font-bold tracking-widest uppercase text-[#030A0F] bg-[#00E5FF] hover:bg-[#FFFFFF] hover:shadow-[0_0_20px_rgba(0,229,255,0.6)] rounded-lg transition-all"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        )}
        {/* Camera Modal */}
        {isCameraOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#030A0F]/90 backdrop-blur-sm p-4 animate-in fade-in duration-300">
            <div className="card-neon w-full max-w-lg rounded-2xl overflow-hidden flex flex-col relative border border-[#00E5FF]/50 shadow-[0_0_30px_rgba(0,229,255,0.3)]">
              <div className="p-4 border-b border-[#00E5FF]/20 flex justify-between items-center bg-[#030A0F]">
                <h3 className="text-sm font-mono text-[#00E5FF] tracking-[0.2em] uppercase flex items-center">
                  <Camera className="w-4 h-4 mr-2" />
                  Scanner Active
                </h3>
                <button 
                  onClick={stopCamera}
                  className="text-[#E0E0E0]/70 hover:text-[#00E5FF] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="relative bg-black aspect-[3/4] sm:aspect-video flex items-center justify-center overflow-hidden">
                {cameraError ? (
                  <div className="text-center p-6">
                    <p className="text-red-400 font-mono text-sm mb-6">{cameraError}</p>
                    <div className="flex flex-col space-y-3">
                      <button 
                        onClick={() => {
                          stopCamera();
                          cameraInputRef.current?.click();
                        }}
                        className="px-4 py-3 text-xs font-bold tracking-widest uppercase text-[#030A0F] bg-[#00E5FF] hover:bg-[#FFFFFF] rounded-lg transition-colors"
                      >
                        Use Native Camera
                      </button>
                      <button 
                        onClick={stopCamera}
                        className="px-4 py-3 text-xs font-bold tracking-widest uppercase text-[#E0E0E0] border border-[#E0E0E0]/30 hover:border-[#E0E0E0] rounded-lg transition-colors"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover"
                    />
                    {/* Scanner overlay grid */}
                    <div className="absolute inset-0 pointer-events-none border-2 border-[#00E5FF]/30 m-8 rounded-xl">
                      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#00E5FF] -mt-0.5 -ml-0.5 rounded-tl-xl"></div>
                      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#00E5FF] -mt-0.5 -mr-0.5 rounded-tr-xl"></div>
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#00E5FF] -mb-0.5 -ml-0.5 rounded-bl-xl"></div>
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#00E5FF] -mb-0.5 -mr-0.5 rounded-br-xl"></div>
                      {/* Scanning line animation */}
                      <div className="absolute top-0 left-0 w-full h-0.5 bg-[#00E5FF] shadow-[0_0_10px_#00E5FF] animate-[scan_2s_ease-in-out_infinite]"></div>
                    </div>
                  </>
                )}
              </div>
              
              {!cameraError && (
                <div className="p-6 bg-[#030A0F] flex justify-center border-t border-[#00E5FF]/20">
                  <button 
                    onClick={captureImage}
                    className="relative group flex items-center justify-center w-16 h-16 rounded-full border-2 border-[#00E5FF] bg-[#00E5FF]/10 hover:bg-[#00E5FF]/30 transition-all duration-300 shadow-[0_0_15px_rgba(0,229,255,0.3)] hover:shadow-[0_0_25px_rgba(0,229,255,0.5)]"
                  >
                    <div className="w-12 h-12 rounded-full bg-[#00E5FF] group-hover:scale-90 transition-transform duration-300"></div>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Hidden inputs */}
        <input 
          type="file" 
          ref={cameraInputRef} 
          className="hidden" 
          accept="image/*" 
          capture="environment"
          onChange={(e) => handleFileUpload(e, 'camera')}
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}
