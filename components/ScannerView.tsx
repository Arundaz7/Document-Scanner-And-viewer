
import React, { useRef, useState, useEffect, useCallback } from 'react';
/* Added Check to imports */
import { Camera as CameraIcon, X, ChevronLeft, Zap, RefreshCw, Layers, Check } from 'lucide-react';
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
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
      alert("Please allow camera access to scan documents.");
      onCancel();
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
      
      // Simulate "High Res" processing
      const imageData = canvas.toDataURL('image/jpeg', 0.9);
      
      const newPage: ScannedPage = {
        id: Math.random().toString(36).substr(2, 9),
        originalImage: imageData,
        processedImage: imageData, // In real app, perspective correction would happen here
        timestamp: Date.now()
      };
      
      setScannedPages(prev => [...prev, newPage]);
      
      // Flash effect
      setFlash(true);
      setTimeout(() => {
        setFlash(false);
        setIsCapturing(false);
      }, 300);
    }
  }, [videoRef, canvasRef]);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* Top Controls */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/50 to-transparent">
        <button onClick={onCancel} className="p-2 glass rounded-full">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex gap-4">
          <button className="p-2 glass rounded-full">
            <Zap className="w-5 h-5" />
          </button>
          <button className="p-2 glass rounded-full">
            <Layers className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Viewfinder */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Mock Edge Detection Overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[80%] h-[70%] border-2 border-indigo-400/50 rounded-lg relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-indigo-400 rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-indigo-400 rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-indigo-400 rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-indigo-400 rounded-br-lg"></div>
            
            <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-indigo-400/20"></div>
            <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-indigo-400/20"></div>
          </div>
        </div>

        {/* Flash Overlay */}
        {flash && <div className="absolute inset-0 bg-white z-30 transition-opacity"></div>}
      </div>

      {/* Bottom Controls */}
      <div className="bg-black/80 backdrop-blur-xl p-8 pb-12">
        <div className="flex justify-center gap-8 mb-8 overflow-x-auto">
          {Object.values(ScanMode).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`whitespace-nowrap px-4 py-1 rounded-full text-xs font-medium transition-all ${
                mode === m ? 'bg-white text-black' : 'text-white/40'
              }`}
            >
              {m.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between max-w-sm mx-auto">
          <div className="w-14 h-14 rounded-xl border-2 border-white/20 overflow-hidden relative">
            {scannedPages.length > 0 ? (
              <img src={scannedPages[scannedPages.length - 1].processedImage} className="w-full h-full object-cover" alt="prev" />
            ) : (
              <div className="w-full h-full bg-white/5"></div>
            )}
            {scannedPages.length > 0 && (
              <span className="absolute top-0 right-0 bg-indigo-500 text-[10px] px-1 rounded-bl">
                {scannedPages.length}
              </span>
            )}
          </div>

          <button 
            onClick={captureFrame}
            disabled={isCapturing}
            className="w-20 h-20 rounded-full border-4 border-white/30 flex items-center justify-center active:scale-95 transition-all"
          >
            <div className="w-16 h-16 rounded-full bg-white"></div>
          </button>

          <button 
            onClick={() => onComplete(scannedPages)}
            disabled={scannedPages.length === 0}
            className={`w-14 h-14 glass rounded-full flex items-center justify-center transition-all ${
              scannedPages.length === 0 ? 'opacity-20 pointer-events-none' : 'opacity-100 hover:bg-white/10'
            }`}
          >
            <Check className="w-6 h-6 text-green-400" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScannerView;
