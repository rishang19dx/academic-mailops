import React, { useState } from 'react';
import { X, Mail, Sparkles, Send, User, MessageSquare, Zap, AlertTriangle } from 'lucide-react';

interface IngestEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIngest: (emailData: { senderName: string; senderEmail: string; subject: string; body: string }) => Promise<void>;
  isLoading: boolean;
  userEmail?: string;
}

export const IngestEmailModal: React.FC<IngestEmailModalProps> = ({
  isOpen,
  onClose,
  onIngest,
  isLoading,
  userEmail,
}) => {
  const [senderName, setSenderName] = useState('Student B23173');
  const [senderEmail, setSenderEmail] = useState(userEmail || 'b23173@students.iitmandi.ac.in');
  const [subject, setSubject] = useState('Request for Bonafide Certificate for Passport Renewal');
  const [body, setBody] = useState(
    `Dear Academic Helpdesk & Registrar,\n\nI am writing to request a Bonafide Student Certificate for my passport renewal application. My roll number is B23173 (B.Tech Computer Science and Engineering).\n\nCould you please issue the certificate at the earliest?\n\nThank you,\n${senderName}`
  );

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderEmail || !subject || !body) return;
    await onIngest({ senderName, senderEmail, subject, body });
    onClose();
  };

  const loadPresetScenario = (scenario: 'overload' | 'outpass' | 'bonafide') => {
    if (scenario === 'overload') {
      setSubject('Request for Special Approval: Course Credit Overload (24 Credits)');
      setBody(
        `Dear Academic Section,\n\nI wish to register for an additional elective CS502 Advanced Machine Learning, taking my semester credits to 24. My current CGPA is 8.65 with zero backlogs.\n\nKindly approve my credit overload request.\n\nSincerely,\n${senderName}`
      );
    } else if (scenario === 'outpass') {
      setSubject('Emergency Hostel Outpass Request & Leave Application');
      setBody(
        `Respected Chief Warden,\n\nI need an emergency hostel outpass for 3 days due to an urgent family issue. My parents have submitted an email consent.\n\nPlease approve my hostel leave and outpass.\n\nThanks,\n${senderName}`
      );
    } else if (scenario === 'bonafide') {
      setSubject('Application for Bonafide Certificate and Academic Transcript');
      setBody(
        `Respected Registrar,\n\nI am applying for an educational loan and require an official Bonafide Certificate and semester transcript. My roll number is B23173.\n\nKindly process my document issuance.\n\nRegards,\n${senderName}`
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full shadow-2xl text-slate-200 overflow-hidden my-6">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-indigo-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Ingest Email for AI Triage</h2>
              <p className="text-xs text-slate-400">Test AI classification, RAG retrieval, and draft response live</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          {/* Presets Bar */}
          <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl space-y-2">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase flex items-center space-x-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>QUICK SAMPLE SCENARIOS:</span>
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => loadPresetScenario('overload')}
                className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-indigo-300 font-mono text-[11px]"
              >
                Course Overload (24 Credits)
              </button>
              <button
                type="button"
                onClick={() => loadPresetScenario('outpass')}
                className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-cyan-300 font-mono text-[11px]"
              >
                Emergency Hostel Leave
              </button>
              <button
                type="button"
                onClick={() => loadPresetScenario('bonafide')}
                className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-purple-300 font-mono text-[11px]"
              >
                Bonafide & Transcript
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-mono text-slate-400 block mb-1">SENDER NAME</label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-slate-400 block mb-1">SENDER EMAIL ADDRESS</label>
              <input
                type="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                required
                placeholder="e.g. b23173@students.iitmandi.ac.in"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono text-slate-400 block mb-1">EMAIL SUBJECT</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-semibold"
            />
          </div>

          <div>
            <label className="text-[10px] font-mono text-slate-400 block mb-1">EMAIL BODY</label>
            <textarea
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 leading-relaxed font-sans"
            />
          </div>

          {/* Action Footer */}
          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 shadow"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Running Gemini AI Triage...' : 'Ingest & Run AI Triage'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
