
import React, { useState } from 'react';
import { 
  ChevronLeft, Save, Sliders, Type, Trash2, 
  Download, Image as ImageIcon, FileText, 
  RefreshCw, Lock, Unlock, Sparkles, Languages
} from 'lucide-react';
import { Document, ScannedPage, ProcessingSettings, ScanMode } from '../types';
import { GoogleGenAI } from '@google/genai';

interface DocumentEditorProps {
  document: Document;
  onSave: (doc: Document) => void;
  onCancel: () => void;
}

const DocumentEditor: React.FC<DocumentEditorProps> = ({ document, onSave, onCancel }) => {
  const [docState, setDocState] = useState<Document>(document);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isOcrRunning, setIsOcrRunning] = useState(false);

  const currentPage = docState.pages[currentPageIndex];

  const handleOcr = async () => {
    if (!currentPage) return;
    setIsOcrRunning(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = currentPage.processedImage.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
            { text: "Transcribe the text from this document image exactly. Maintain formatting where possible." }
          ]
        }
      });
      
      const text = response.text || "No text detected";
      
      const updatedPages = [...docState.pages];
      updatedPages[currentPageIndex] = { ...currentPage, ocrText: text };
      setDocState({ ...docState, pages: updatedPages });
    } catch (e) {
      console.error("OCR failed", e);
      alert("AI Analysis failed. Please check your internet connection.");
    } finally {
      setIsOcrRunning(false);
    }
  };

  const handleEnhance = () => {
    setIsProcessing(true);
    // Simulate AI enhancement delay
    setTimeout(() => {
      setIsProcessing(false);
    }, 1500);
  };

  const toggleSecurity = () => {
    setDocState(prev => ({
      ...prev,
      passwordProtected: !prev.passwordProtected
    }));
  };

  const deletePage = () => {
    const updatedPages = docState.pages.filter((_, i) => i !== currentPageIndex);
    if (updatedPages.length === 0) {
      onCancel();
      return;
    }
    setDocState({ ...docState, pages: updatedPages });
    setCurrentPageIndex(Math.max(0, currentPageIndex - 1));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col">
      <header className="p-4 glass flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={onCancel} className="p-2 hover:bg-white/10 rounded-xl transition-all">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <input 
            className="bg-transparent font-semibold text-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded px-2"
            value={docState.name}
            onChange={(e) => setDocState({...docState, name: e.target.value})}
          />
        </div>
        <button 
          onClick={() => onSave(docState)}
          className="vibrant-gradient px-6 py-2 rounded-xl flex items-center gap-2 font-medium hover:scale-105 transition-all"
        >
          <Save className="w-4 h-4" />
          Save
        </button>
      </header>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        {/* Main Preview */}
        <div className="flex-1 p-4 flex flex-col items-center justify-center relative bg-slate-900/50">
          <div className="max-w-full max-h-[70vh] relative group shadow-2xl shadow-black/50">
            {currentPage && (
              <>
                <img 
                  src={currentPage.processedImage} 
                  className={`max-w-full max-h-[70vh] rounded-lg object-contain transition-all ${isProcessing ? 'brightness-125 blur-sm' : ''}`} 
                  alt="scan"
                />
                {isProcessing && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <RefreshCw className="w-12 h-12 text-indigo-400 animate-spin" />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mt-8 flex items-center gap-4">
            <button 
              disabled={currentPageIndex === 0}
              onClick={() => setCurrentPageIndex(p => p - 1)}
              className="p-2 glass rounded-full disabled:opacity-20"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-slate-400">
              Page {currentPageIndex + 1} of {docState.pages.length}
            </span>
            <button 
              disabled={currentPageIndex === docState.pages.length - 1}
              onClick={() => setCurrentPageIndex(p => p + 1)}
              className="p-2 glass rounded-full rotate-180 disabled:opacity-20"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Side Controls / Text View */}
        <div className="w-full lg:w-96 glass-l border-t lg:border-t-0 lg:border-l border-white/10 p-6 overflow-y-auto">
          <div className="flex gap-2 mb-6">
            <button 
              onClick={handleEnhance}
              className="flex-1 py-3 glass rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs font-semibold"
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              Enhance
            </button>
            <button 
              onClick={handleOcr}
              disabled={isOcrRunning}
              className="flex-1 py-3 glass rounded-2xl flex items-center justify-center gap-2 hover:bg-white/10 transition-all text-xs font-semibold"
            >
              {isOcrRunning ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4 text-blue-400" />}
              AI OCR
            </button>
          </div>

          {currentPage?.ocrText ? (
            <div className="mb-6">
              <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2 block">Extracted Text</label>
              <div className="p-4 glass rounded-2xl text-sm text-slate-300 whitespace-pre-wrap max-h-48 overflow-y-auto border border-white/5">
                {currentPage.ocrText}
              </div>
            </div>
          ) : null}

          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-2 block">Actions</label>
            
            <div className="grid grid-cols-2 gap-3">
              <button className="p-4 glass rounded-2xl flex flex-col items-center gap-2 hover:bg-white/10 transition-all">
                <Download className="w-5 h-5 text-indigo-400" />
                <span className="text-[10px] font-medium">Export PDF</span>
              </button>
              <button className="p-4 glass rounded-2xl flex flex-col items-center gap-2 hover:bg-white/10 transition-all">
                <ImageIcon className="w-5 h-5 text-pink-400" />
                <span className="text-[10px] font-medium">Save Gallery</span>
              </button>
              <button 
                onClick={toggleSecurity}
                className={`p-4 glass rounded-2xl flex flex-col items-center gap-2 transition-all ${docState.passwordProtected ? 'bg-indigo-500/20' : 'hover:bg-white/10'}`}
              >
                {docState.passwordProtected ? <Lock className="w-5 h-5 text-indigo-400" /> : <Unlock className="w-5 h-5 text-slate-400" />}
                <span className="text-[10px] font-medium">{docState.passwordProtected ? 'Secured' : 'No Lock'}</span>
              </button>
              <button 
                onClick={deletePage}
                className="p-4 glass rounded-2xl flex flex-col items-center gap-2 hover:bg-red-500/10 transition-all"
              >
                <Trash2 className="w-5 h-5 text-red-400" />
                <span className="text-[10px] font-medium text-red-400">Delete Page</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentEditor;
