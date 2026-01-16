
import React, { useState, useEffect, useCallback } from 'react';
import { Camera, FileText, Image as ImageIcon, Settings, Trash2, Shield, Search, Plus, Check, ChevronRight, Download, Filter, Sliders, Type } from 'lucide-react';
import { ScanMode, Document, ScannedPage, ProcessingSettings } from './types';
import ScannerView from './components/ScannerView';
import DocumentList from './components/DocumentList';
import DocumentEditor from './components/DocumentEditor';
import { GoogleGenAI } from '@google/genai';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'scanner' | 'editor'>('home');
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocument, setActiveDocument] = useState<Document | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('dsp_documents');
    if (saved) {
      try {
        setDocuments(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load documents", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('dsp_documents', JSON.stringify(documents));
  }, [documents]);

  const startNewScan = () => {
    const newDoc: Document = {
      id: Date.now().toString(),
      name: `New Scan ${new Date().toLocaleDateString()}`,
      pages: [],
      createdAt: Date.now(),
      passwordProtected: false
    };
    setActiveDocument(newDoc);
    setView('scanner');
  };

  const handleScanComplete = (pages: ScannedPage[]) => {
    if (activeDocument) {
      const updatedDoc = { ...activeDocument, pages: [...activeDocument.pages, ...pages] };
      setActiveDocument(updatedDoc);
      setView('editor');
    }
  };

  const handleSaveDocument = (doc: Document) => {
    setDocuments(prev => {
      const exists = prev.find(d => d.id === doc.id);
      if (exists) {
        return prev.map(d => d.id === doc.id ? doc : d);
      }
      return [doc, ...prev];
    });
    setView('home');
    setActiveDocument(null);
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-pink-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      <main className="relative z-10 max-w-4xl mx-auto px-4 py-8 h-screen flex flex-col">
        {view === 'home' && (
          <div className="flex flex-col h-full">
            <header className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  DocScanner Pro
                </h1>
                <p className="text-slate-400 text-sm">Professional scanning at your fingertips</p>
              </div>
              <button className="p-3 glass rounded-2xl hover:bg-white/10 transition-all">
                <Settings className="w-5 h-5 text-slate-300" />
              </button>
            </header>

            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search documents, text, dates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 glass rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-500"
              />
            </div>

            <div className="flex-1 overflow-y-auto pb-24">
              {documents.length > 0 ? (
                <DocumentList 
                  documents={documents.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()))} 
                  onDelete={handleDeleteDocument}
                  onSelect={(doc) => {
                    setActiveDocument(doc);
                    setView('editor');
                  }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full opacity-60">
                  <div className="w-24 h-24 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
                    <FileText className="w-10 h-10 text-slate-500" />
                  </div>
                  <p className="text-slate-400">No documents scanned yet</p>
                </div>
              )}
            </div>

            {/* Sticky Floating Action Button */}
            <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 flex justify-center gap-4">
               <button 
                onClick={startNewScan}
                className="vibrant-gradient animate-gradient shadow-xl shadow-indigo-500/20 px-8 py-4 rounded-3xl flex items-center gap-2 hover:scale-105 transition-all font-semibold"
              >
                <Camera className="w-6 h-6" />
                <span>Start Scanning</span>
              </button>
            </div>
          </div>
        )}

        {view === 'scanner' && (
          <ScannerView 
            onCancel={() => setView('home')} 
            onComplete={handleScanComplete}
          />
        )}

        {view === 'editor' && activeDocument && (
          <DocumentEditor 
            document={activeDocument}
            onSave={handleSaveDocument}
            onCancel={() => {
              setView('home');
              setActiveDocument(null);
            }}
          />
        )}
      </main>
    </div>
  );
};

export default App;
