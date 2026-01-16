
import React, { useState } from 'react';
import { 
  ChevronLeft, Save, Trash2, Download, Image as ImageIcon, 
  RefreshCw, Lock, Unlock, Sparkles, Languages, BrainCircuit, FileSearch, Copy
} from 'lucide-react';
import { Document, ScannedPage } from '../types';
import { GoogleGenAI } from '@google/genai';

interface DocumentEditorProps {
  document: Document;
  theme: 'dark' | 'light';
  onSave: (doc: Document) => void;
  onCancel: () => void;
}

const DocumentEditor: React.FC<DocumentEditorProps> = ({ document, theme, onSave, onCancel }) => {
  const [docState, setDocState] = useState<Document>(document);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOcrRunning, setIsOcrRunning] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const currentPage = docState.pages[currentPageIndex];

  const handleGeminiAction = async (action: 'ocr' | 'summarize' | 'enhance') => {
    if (!currentPage) return;
    
    if (action === 'ocr') setIsOcrRunning(true);
    else setIsProcessing(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = currentPage.processedImage.split(',')[1];
      
      const modelName = action === 'summarize' ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
      
      let prompt = "";
      if (action === 'ocr') prompt = "Transcribe the text from this document image exactly. Return only the text.";
      if (action === 'summarize') prompt = "Analyze this document and provide a 3-sentence summary, followed by a list of key metadata like dates, names, or amounts found.";
      if (action === 'enhance') prompt = "Describe how to improve the readability of this text image (e.g., contrast, brightness) and identify any blurry sections.";

      const response = await ai.models.generateContent({
        model: modelName,
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
            { text: prompt }
          ]
        }
      });

      const resultText = response.text || "AI could not process this image.";

      if (action === 'ocr') {
        const updatedPages = [...docState.pages];
        updatedPages[currentPageIndex] = { ...currentPage, ocrText: resultText };
        setDocState({ ...docState, pages: updatedPages });
      } else if (action === 'summarize') {
        setAiInsight(resultText);
      } else {
        // Enhancement feedback
        setAiInsight(`AI Enhancement Suggestions: ${resultText}`);
      }
    } catch (e) {
      console.error("Gemini failed", e);
      alert("Intelligence plugin error. Please check your API key.");
    } finally {
      setIsOcrRunning(false);
      setIsProcessing(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex flex-col transition-colors duration-500 ${theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      <header className={`p-4 glass flex justify-between items-center ${theme === 'light' ? 'bg-white/90 shadow-sm border-b' : ''}`}>
        <div className="flex items-center gap-3">
          <button onClick={onCancel} className={`p-2 rounded-xl transition-all ${theme === 'dark' ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}>
            <ChevronLeft className="w-6 h-6" />
          </button>
          <input 
            className="bg-transparent font-bold text-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/30 rounded-xl px-3 py-1"
            value={docState.name}
            onChange={(e) => setDocState({...docState, name: e.target.value})}
          />
        </div>
        <button 
          onClick={() => onSave(docState)}
          className="vibrant-gradient px-6 py-2.5 rounded-2xl flex items-center gap-2 font-bold text-white shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all"
        >
          <Save className="w-4 h-4" />
          Save
        </button>
      </header>

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
        <div className="flex-1 p-6 flex flex-col items-center justify-center relative bg-black/5">
          {currentPage && (
            <div className="max-w-full max-h-[60vh] relative group shadow-2xl rounded-xl overflow-hidden">
                <img 
                  src={currentPage.processedImage} 
                  className={`max-w-full max-h-[60vh] object-contain transition-all duration-700 ${isProcessing ? 'brightness-125 blur-sm' : ''}`} 
                  alt="scan"
                />
                {(isProcessing || isOcrRunning) && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-white font-bold animate-pulse">Gemini is thinking...</span>
                    </div>
                  </div>
                )}
            </div>
          )}

          <div className="mt-6 flex items-center gap-6">
            <button 
              disabled={currentPageIndex === 0}
              onClick={() => setCurrentPageIndex(p => p - 1)}
              className="p-3 glass rounded-full disabled:opacity-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-bold opacity-60">
               {currentPageIndex + 1} / {docState.pages.length}
            </span>
            <button 
              disabled={currentPageIndex === docState.pages.length - 1}
              onClick={() => setCurrentPageIndex(p => p + 1)}
              className="p-3 glass rounded-full rotate-180 disabled:opacity-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className={`w-full lg:w-[420px] glass border-t lg:border-t-0 lg:border-l border-white/10 p-6 overflow-y-auto no-scrollbar ${theme === 'light' ? 'bg-white/80' : ''}`}>
          <div className="flex gap-2 mb-6">
            <button 
              onClick={() => handleGeminiAction('enhance')}
              className={`flex-1 py-4 glass rounded-2xl flex flex-col items-center gap-2 hover:scale-[1.02] transition-all text-[9px] font-black uppercase tracking-widest ${theme === 'light' ? 'bg-white' : ''}`}
            >
              <Sparkles className="w-5 h-5 text-purple-500" />
              AI Enhance
            </button>
            <button 
              onClick={() => handleGeminiAction('ocr')}
              disabled={isOcrRunning}
              className={`flex-1 py-4 glass rounded-2xl flex flex-col items-center gap-2 hover:scale-[1.02] transition-all text-[9px] font-black uppercase tracking-widest ${theme === 'light' ? 'bg-white' : ''}`}
            >
              <Languages className="w-5 h-5 text-blue-500" />
              Smart OCR
            </button>
            <button 
              onClick={() => handleGeminiAction('summarize')}
              className={`flex-1 py-4 glass rounded-2xl flex flex-col items-center gap-2 hover:scale-[1.02] transition-all text-[9px] font-black uppercase tracking-widest ${theme === 'light' ? 'bg-white' : ''}`}
            >
              <BrainCircuit className="w-5 h-5 text-emerald-500" />
              Analyze
            </button>
          </div>

          {aiInsight && (
            <div className="mb-6 animate-in slide-in-from-right duration-300">
              <label className="text-[10px] uppercase tracking-widest font-black text-emerald-500 mb-3 flex items-center gap-2">
                <BrainCircuit className="w-3 h-3" /> AI Analysis
              </label>
              <div className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap border ${theme === 'dark' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-100' : 'bg-emerald-50 border-emerald-100 text-emerald-900'}`}>
                {aiInsight}
                <button 
                   onClick={() => setAiInsight(null)}
                   className="mt-3 text-[10px] font-bold underline opacity-50 block"
                >
                  Clear Analysis
                </button>
              </div>
            </div>
          )}

          {currentPage?.ocrText && (
            <div className="mb-6 animate-in fade-in duration-500">
              <div className="flex justify-between items-center mb-3">
                <label className="text-[10px] uppercase tracking-widest font-black text-indigo-500">Full Transcription</label>
                <button 
                  onClick={() => navigator.clipboard.writeText(currentPage.ocrText || '')}
                  className="p-1.5 glass rounded-lg hover:bg-indigo-500/20 transition-all"
                >
                  <Copy className="w-3 h-3 text-indigo-400" />
                </button>
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto border ${theme === 'dark' ? 'bg-black/20 border-white/5 text-slate-300' : 'bg-white border-slate-100 text-slate-700 shadow-inner'}`}>
                {currentPage.ocrText}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-widest font-black text-pink-500 mb-2 block">Quick Actions</label>
            <div className="grid grid-cols-2 gap-3">
              <button className={`p-4 glass rounded-2xl flex flex-col items-center gap-2 hover:bg-indigo-500/10 transition-all ${theme === 'light' ? 'bg-white shadow-sm' : ''}`}>
                <Download className="w-5 h-5 text-indigo-500" />
                <span className="text-[10px] font-bold uppercase">Export PDF</span>
              </button>
              <button 
                onClick={() => setDocState(prev => ({ ...prev, passwordProtected: !prev.passwordProtected }))}
                className={`p-4 glass rounded-2xl flex flex-col items-center gap-2 transition-all ${docState.passwordProtected ? 'bg-indigo-500/20 border-indigo-500/30' : theme === 'light' ? 'bg-white shadow-sm' : ''}`}
              >
                {docState.passwordProtected ? <Lock className="w-5 h-5 text-indigo-500" /> : <Unlock className="w-5 h-5 opacity-40" />}
                <span className="text-[10px] font-bold uppercase">{docState.passwordProtected ? 'Secured' : 'Lock'}</span>
              </button>
              <button 
                onClick={() => {
                  const updatedPages = docState.pages.filter((_, i) => i !== currentPageIndex);
                  if (updatedPages.length === 0) onCancel();
                  else {
                    setDocState({ ...docState, pages: updatedPages });
                    setCurrentPageIndex(Math.max(0, currentPageIndex - 1));
                  }
                }}
                className={`p-4 glass rounded-2xl flex flex-col items-center gap-2 hover:bg-red-500/10 group transition-all ${theme === 'light' ? 'bg-white shadow-sm' : ''}`}
              >
                <Trash2 className="w-5 h-5 text-red-500 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-bold uppercase text-red-500">Delete</span>
              </button>
              <button className={`p-4 glass rounded-2xl flex flex-col items-center gap-2 hover:bg-indigo-500/10 transition-all ${theme === 'light' ? 'bg-white shadow-sm' : ''}`}>
                <FileSearch className="w-5 h-5 text-indigo-400" />
                <span className="text-[10px] font-bold uppercase">Verify AI</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentEditor;
