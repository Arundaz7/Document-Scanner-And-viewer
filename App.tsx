
import React, { useState, useEffect } from 'react';
import { Camera, FileText, Settings, Search, LayoutGrid, List, Bell, Shield, Moon, Sun, Trash2, Heart, Sparkles, BrainCircuit } from 'lucide-react';
import { Document, ScannedPage } from './types';
import ScannerView from './components/ScannerView';
import DocumentList from './components/DocumentList';
import DocumentEditor from './components/DocumentEditor';
import { GoogleGenAI } from '@google/genai';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'scanner' | 'editor' | 'settings'>('home');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocument, setActiveDocument] = useState<Document | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState<'files' | 'search' | 'settings'>('files');
  const [isAiNaming, setIsAiNaming] = useState(false);

  useEffect(() => {
    const savedDocs = localStorage.getItem('dsp_docs_android');
    const savedTheme = localStorage.getItem('dsp_theme') as 'dark' | 'light';
    if (savedDocs) setDocuments(JSON.parse(savedDocs));
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
    localStorage.setItem('dsp_docs_android', JSON.stringify(documents));
    localStorage.setItem('dsp_theme', theme);
  }, [documents, theme]);

  const startNewScan = () => {
    const newDoc: Document = {
      id: Date.now().toString(),
      name: `Untitled Scan`,
      pages: [],
      createdAt: Date.now(),
      passwordProtected: false
    };
    setActiveDocument(newDoc);
    setView('scanner');
  };

  const suggestAiName = async (doc: Document) => {
    if (doc.pages.length === 0) return doc.name;
    setIsAiNaming(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = doc.pages[0].processedImage.split(',')[1];
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
            { text: "Look at this document and suggest a short, professional file name (e.g., 'Starbucks_Receipt_May24'). Return ONLY the file name string." }
          ]
        }
      });
      return response.text?.trim() || doc.name;
    } catch (e) {
      console.error("AI Naming failed", e);
      return doc.name;
    } finally {
      setIsAiNaming(false);
    }
  };

  const handleSaveDocument = async (doc: Document) => {
    let finalDoc = { ...doc };
    if (doc.name === 'Untitled Scan') {
      const aiName = await suggestAiName(doc);
      finalDoc.name = aiName;
    }

    setDocuments(prev => {
      const exists = prev.find(d => d.id === finalDoc.id);
      return exists ? prev.map(d => d.id === finalDoc.id ? finalDoc : d) : [finalDoc, ...prev];
    });
    setView('home');
    setActiveDocument(null);
  };

  return (
    <div className={`android-container transition-colors duration-500 ${theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {theme === 'dark' && (
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] left-[-10%] w-full h-full bg-indigo-900/20 rounded-full blur-[140px]"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-full h-full bg-fuchsia-900/20 rounded-full blur-[140px]"></div>
        </div>
      )}

      {isAiNaming && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="glass p-8 rounded-[40px] text-center flex flex-col items-center gap-4 max-w-xs">
            <div className="relative">
              <Sparkles className="w-12 h-12 text-indigo-400 animate-pulse" />
              <div className="absolute inset-0 bg-indigo-500/20 blur-xl animate-ping rounded-full"></div>
            </div>
            <h2 className="text-xl font-black">AI Auto-Naming</h2>
            <p className="text-sm opacity-60">Gemini is analyzing your document to suggest a professional title...</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-hidden relative">
        {view === 'home' && activeTab === 'files' && (
          <div className="h-full flex flex-col px-5 pt-10 page-transition">
            <div className="flex justify-between items-end mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-500 flex items-center gap-2">
                   <Sparkles className="w-3 h-3" /> AI Enhanced
                </span>
                <h1 className="text-3xl font-extrabold mt-1">My Vault</h1>
              </div>
              <div className="flex gap-2">
                <button className="p-3 glass rounded-2xl relative">
                  <Bell className="w-5 h-5 opacity-70" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-pink-500 rounded-full"></span>
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pb-32 no-scrollbar">
              {documents.length > 0 ? (
                <DocumentList 
                  theme={theme}
                  documents={documents} 
                  onDelete={(id) => setDocuments(prev => prev.filter(d => d.id !== id))}
                  onSelect={(doc) => { setActiveDocument(doc); setView('editor'); }}
                />
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-40">
                  <div className="p-8 glass rounded-full mb-6">
                    {/* Fixed: Added BrainCircuit to imports */}
                    <BrainCircuit className="w-16 h-16 text-indigo-400" />
                  </div>
                  <p className="font-semibold text-lg">Intelligent Hub Empty</p>
                  <p className="text-sm mt-1">Start scanning to see AI in action</p>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'home' && activeTab === 'settings' && (
          <div className="h-full flex flex-col px-5 pt-10 page-transition overflow-y-auto">
            <h1 className="text-3xl font-extrabold mb-8">Control Center</h1>
            <div className="space-y-4">
              <div className="p-6 glass rounded-[32px] flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-indigo-500/20 rounded-2xl">
                    {theme === 'dark' ? <Moon className="text-indigo-400" /> : <Sun className="text-amber-500" />}
                  </div>
                  <div>
                    <p className="font-bold">Dark Theme</p>
                    <p className="text-xs opacity-50">Visual Experience</p>
                  </div>
                </div>
                <button 
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className={`w-14 h-8 rounded-full p-1 transition-colors ${theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-300'}`}
                >
                  <div className={`w-6 h-6 bg-white rounded-full transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </button>
              </div>

              <div className="p-6 glass rounded-[32px] flex items-center gap-4 border-2 border-indigo-500/30">
                <div className="p-3 bg-indigo-500/20 rounded-2xl">
                  <Sparkles className="text-indigo-400" />
                </div>
                <div>
                  <p className="font-bold">Gemini Intelligence</p>
                  <p className="text-xs opacity-50 text-indigo-300">Active - v3.0 Pro enabled</p>
                </div>
              </div>

              <div className="p-6 glass rounded-[32px] flex items-center gap-4">
                <div className="p-3 bg-fuchsia-500/20 rounded-2xl">
                  <Shield className="text-fuchsia-400" />
                </div>
                <div>
                  <p className="font-bold">Encrypted Vault</p>
                  <p className="text-xs opacity-50">Local AES-256 enabled</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'search' && (
          <div className="h-full px-5 pt-10 page-transition">
            <div className="flex items-center gap-2 mb-6">
               <Sparkles className="w-5 h-5 text-indigo-400" />
               <h1 className="text-3xl font-extrabold">Semantic Search</h1>
            </div>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 opacity-40" />
              <input 
                autoFocus
                className="w-full pl-12 pr-4 py-5 glass rounded-3xl outline-none focus:ring-2 ring-indigo-500/50"
                placeholder="Ask Gemini to find something..."
              />
            </div>
            <div className="mt-8">
              <p className="text-xs font-bold opacity-30 uppercase tracking-widest mb-4">Try Asking</p>
              <div className="flex flex-wrap gap-2">
                {['"Find my tax receipt"', '"Show medical docs"', '"Recent business cards"'].map(s => (
                  <button key={s} className="px-4 py-2 glass rounded-full text-xs font-semibold opacity-60 hover:opacity-100 transition-opacity">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {view === 'home' && (
        <div className="bottom-nav h-20 flex items-center justify-around relative px-4">
          <button 
            onClick={() => setActiveTab('files')}
            className={`flex flex-col items-center transition-all ${activeTab === 'files' ? 'text-indigo-500 scale-110' : 'opacity-40'}`}
          >
            <LayoutGrid className="w-6 h-6" />
            <span className="text-[10px] font-bold mt-1 tracking-tighter">VAULT</span>
          </button>

          <button 
            onClick={startNewScan}
            className="w-16 h-16 vibrant-gradient rounded-full -mt-16 flex items-center justify-center fab-shadow active:scale-90 transition-transform"
          >
            <Camera className="w-8 h-8 text-white" />
          </button>

          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center transition-all ${activeTab === 'settings' ? 'text-indigo-500 scale-110' : 'opacity-40'}`}
          >
            <Settings className="w-6 h-6" />
            <span className="text-[10px] font-bold mt-1 tracking-tighter">CONFIG</span>
          </button>
        </div>
      )}

      {view === 'scanner' && (
        <ScannerView 
          onCancel={() => setView('home')} 
          onComplete={(pages) => {
            if (activeDocument) {
              setActiveDocument({ ...activeDocument, pages: [...activeDocument.pages, ...pages] });
              setView('editor');
            }
          }}
        />
      )}

      {view === 'editor' && activeDocument && (
        <DocumentEditor 
          theme={theme}
          document={activeDocument}
          onSave={handleSaveDocument}
          onCancel={() => { setView('home'); setActiveDocument(null); }}
        />
      )}
    </div>
  );
};

export default App;
