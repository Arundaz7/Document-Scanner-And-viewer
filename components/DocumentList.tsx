
import React from 'react';
import { Trash2, Clock, Layers, ChevronRight } from 'lucide-react';
import { Document } from '../types';

interface DocumentListProps {
  documents: Document[];
  theme: 'dark' | 'light';
  onDelete: (id: string) => void;
  onSelect: (doc: Document) => void;
}

const DocumentList: React.FC<DocumentListProps> = ({ documents, theme, onDelete, onSelect }) => {
  return (
    <div className="space-y-4">
      {documents.map((doc) => (
        <div 
          key={doc.id}
          onClick={() => onSelect(doc)}
          className={`flex items-center p-3 rounded-[24px] glass active:scale-[0.98] transition-all ${theme === 'light' ? 'bg-white shadow-sm border-slate-200' : ''}`}
        >
          <div className="w-16 h-20 rounded-2xl overflow-hidden bg-slate-900 shadow-lg flex-shrink-0">
            {doc.pages[0] ? (
              <img src={doc.pages[0].processedImage} className="w-full h-full object-cover" alt="preview" />
            ) : (
              <div className="w-full h-full flex items-center justify-center opacity-20">
                <Layers />
              </div>
            )}
          </div>
          
          <div className="ml-4 flex-1">
            <h3 className="font-bold text-lg leading-tight line-clamp-1">{doc.name}</h3>
            <div className="flex items-center gap-2 mt-1 opacity-50 text-xs font-semibold">
              <span className="flex items-center gap-1"><Layers className="w-3 h-3" /> {doc.pages.length} Pages</span>
              <span>•</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(doc.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="pr-2 opacity-30">
            <ChevronRight />
          </div>
        </div>
      ))}
    </div>
  );
};

export default DocumentList;
