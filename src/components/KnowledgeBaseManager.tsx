import React, { useState } from 'react';
import { Layers, Plus, BookOpen, Search, Tag, UserCheck, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { KnowledgeDoc, AuthState } from '../types';

interface KnowledgeBaseManagerProps {
  documents: KnowledgeDoc[];
  authState: AuthState;
  onAddDocument: (doc: { title: string; category: string; content: string; tags: string }) => Promise<void>;
  isLoading: boolean;
}

export const KnowledgeBaseManager: React.FC<KnowledgeBaseManagerProps> = ({
  documents,
  authState,
  onAddDocument,
  isLoading,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Billing');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { user } = authState;
  const canWrite = user?.scopes.includes('knowledge:write');

  const filteredDocs = documents.filter((doc) =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) {
      setErrorMsg(`RBAC Restriction: Your role '${user?.role}' lacks required 'knowledge:write' scope permission.`);
      return;
    }
    if (!title || !content) {
      setErrorMsg('Please enter a title and content.');
      return;
    }

    setErrorMsg(null);
    await onAddDocument({ title, category, content, tags });
    setTitle('');
    setContent('');
    setTags('');
    setIsAdding(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl h-full flex flex-col overflow-hidden shadow-xl text-slate-200">
      
      {/* Header Bar */}
      <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-slate-100">RAG Knowledge Base Context Manager</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Enterprise policy documents & guides used for grounding Gemini AI response drafts
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Close Form' : 'Add Policy Article'}</span>
        </button>
      </div>

      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        
        {/* Permission Error Banner */}
        {errorMsg && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Add Article Form Modal / Section */}
        {isAdding && (
          <form onSubmit={handleSubmit} className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center space-x-1">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Create New Knowledge Base Document</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">DOCUMENT TITLE</label>
                <input
                  type="text"
                  placeholder="e.g. SLA Terms for High Availability API"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-slate-400 block mb-1">CATEGORY</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="Billing">Billing</option>
                  <option value="Technical">Technical</option>
                  <option value="Security">Security</option>
                  <option value="Sales">Sales</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 block mb-1">POLICY CONTENT (RAG VECTOR SOURCE)</label>
              <textarea
                rows={4}
                placeholder="Enter detailed facts, guidelines, money-back policy terms, or SLAs..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 block mb-1">KEYWORDS / TAGS (Comma separated)</label>
              <input
                type="text"
                placeholder="e.g. refund, billing, cancel, guarantee"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
              >
                Save & Index for RAG
              </button>
            </div>
          </form>
        )}

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            placeholder="Search knowledge articles by title, content, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Articles List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredDocs.map((doc) => (
            <div key={doc.id} className="bg-slate-950 border border-slate-800/80 p-4 rounded-xl space-y-2 hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                  {doc.category}
                </span>
                <span className="text-[10px] font-mono text-slate-500">{doc.author}</span>
              </div>

              <h3 className="font-bold text-xs text-slate-100">{doc.title}</h3>

              <p className="text-[11px] text-slate-300 font-sans leading-relaxed line-clamp-3">
                {doc.content}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[10px]">
                <div className="flex items-center space-x-1 text-slate-400 font-mono">
                  <Tag className="w-3 h-3 text-slate-500" />
                  <span>{doc.tags.join(', ')}</span>
                </div>
                <span className="text-slate-500 font-mono">
                  {new Date(doc.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
