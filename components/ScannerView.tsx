
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera as CameraIcon, ChevronLeft, Zap, RefreshCw, Layers, Check } from 'lucide-react';
import { ScanMode, ScannedPage } from '../types';

interface ScannerViewProps {
  onCancel: () => void;
  onComplete: (pages: ScannedPage[]) => void;
}

const ScannerView: React.FC<ScannerViewProps> = ({ onCancel, onComplete }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mode, setMode] = useState<ScanMode>(ScanMode.DOCUMENT);
  const [isCapturing, setIsCapturing] = useState(false);
  const [scannedPages, setScannedPages] = useState<ScannedPage[]>([]);
  const [flash, setFlash] = useState(false);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
    } catch (err) {
      alert("Camera access is required for scanning.");
      onCancel();
    }
  };

  useEffect(() => {
    startCamera();
    return () => stream?.getTracks().forEach(track => track.stop());
  }, []);

  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsCapturing(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL('image/jpeg', 0.9);
      setScannedPages(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        originalImage: imageData,
        processedImage: imageData,
        timestamp: Date.now()
      }]);
      setFlash(true);
      if ('vibrate' in navigator) navigator.vibrate(50);
      setTimeout(() => { setFlash(false); setIsCapturing(false); }, 200);
    }
  }, [videoRef, canvasRef]);

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col page-transition">
      <div className="absolute top-10 left-0 right-0 p-4 flex justify-between items-center z-20">
        <button onClick={onCancel} className="p-3 glass rounded-2xl"><ChevronLeft /></button>
        <button className="p-3 glass rounded-2xl"><Zap /></button>
      </div>

      <div className="flex-1 relative flex items-center justify-center overflow-hidden">
        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
        <div className="absolute inset-0 pointer-events-none border-[40px] border-black/20">
           <div className="w-full h-full border-2 border-indigo-400/40 rounded-3xl relative">
              <div className="absolute -top-1 -left-1 w-10 h-10 border-t-4 border-l-4 border-indigo-400 rounded-tl-3xl"></div>
              <div className="absolute -top-1 -right-1 w-10 h-10 border-t-4 border-r-4 border-indigo-400 rounded-tr-3xl"></div>
              <div className="absolute -bottom-1 -left-1 w-10 h-10 border-b-4 border-l-4 border-indigo-400 rounded-bl-3xl"></div>
              <div className="absolute -bottom-1 -right-1 w-10 h-10 border-b-4 border-r-4 border-indigo-400 rounded-br-3xl"></div>
           </div>
        </div>
        {flash && <div className="absolute inset-0 bg-white z-30 opacity-50"></div>}
      </div>

      <div className="bg-black/90 p-8 pb-12">
        <div className="flex justify-center gap-6 mb-10">
          {Object.values(ScanMode).map(m => (
            <button 
              key={m} 
              onClick={() => setMode(m)}
              className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all ${mode === m ? 'bg-indigo-600 text-white' : 'opacity-40'}`}
            >
              {m.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="w-16 h-16 rounded-2xl glass overflow-hidden flex items-center justify-center">
            {scannedPages.length > 0 ? (
              <img src={scannedPages[scannedPages.length-1].processedImage} className="w-full h-full object-cover" alt="prev" />
            ) : <Layers className="opacity-20" />}
          </div>
          <button onClick={captureFrame} className="w-20 h-20 bg-white rounded-full p-1 shadow-2xl shadow-white/20 active:scale-90 transition-transform">
            <div className="w-full h-full border-4 border-black/10 rounded-full"></div>
          </button>
          <button 
            disabled={scannedPages.length === 0}
            onClick={() => onComplete(scannedPages)}
            className="w-16 h-16 vibrant-gradient rounded-2xl flex items-center justify-center disabled:opacity-20 transition-opacity"
          >
            <Check className="text-white w-8 h-8" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScannerView;
