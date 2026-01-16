
import React from 'react';
import { Trash2, Clock, Layers, Shield } from 'lucide-react';
import { Document } from '../types';

interface DocumentListProps {
  documents: Document[];
  onDelete: (id: string) => void;
  onSelect: (doc: Document) => void;
}

const DocumentList: React.FC<DocumentListProps> = ({ documents, onDelete, onSelect }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {documents.map((doc) => (
        <div 
          key={doc.id}
          onClick={() => onSelect(doc)}
          className="glass rounded-3xl p-4 flex flex-col group cursor-pointer hover:bg-white/[0.08] transition-all"
        >
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 mb-4">
            {doc.pages[0] ? (
              <img 
                src={doc.pages[0].processedImage} 
                alt={doc.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Layers className="w-12 h-12 text-slate-700" />
              </div>
            )}
            
            <div className="absolute top-3 left-3 flex gap-2">
              <span className="px-2 py-1 bg-black/50 backdrop-blur-md rounded-lg text-[10px] flex items-center gap-1">
                <Layers className="w-3 h-3" />
                {doc.pages.length} Pages
              </span>
              {doc.passwordProtected && (
                <span className="px-2 py-1 bg-indigo-500/50 backdrop-blur-md rounded-lg text-[10px] flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                </span>
              )}
            </div>
          </div>

          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-semibold text-slate-200 line-clamp-1">{doc.name}</h3>
              <div className="flex items-center gap-1 mt-1 opacity-50 text-xs">
                <Clock className="w-3 h-3" />
                {new Date(doc.createdAt).toLocaleDateString()}
              </div>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onDelete(doc.id);
              }}
              className="p-2 rounded-xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DocumentList;
