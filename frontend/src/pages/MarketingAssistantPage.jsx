import { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { workspaceService } from '../services/workspaceService';

const QUICK_PROMPTS = [
  'How can I promote my business this month?',
  'Give me 30 days of Instagram content ideas',
  'Create a festival marketing plan',
  'How can I increase customer engagement?',
];

export default function MarketingAssistantPage() {
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Welcome to Skenetic Social AI Marketing Assistant! Ask me for a 30-day content calendar, campaign ideas, or engagement strategies tailored to your active business profile.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || sending) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: msg }]);
    setSending(true);
    try {
      const res = await workspaceService.sendAssistantMessage({
        conversationId,
        message: msg,
      });
      setConversationId(res.data.conversationId);
      setMessages((prev) => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error: ${err.message || 'Could not reach assistant.'}` },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout
      title="AI Marketing Assistant"
      subtitle="Conversational AI strategist using your saved business profile as context."
    >
      <div className="card-premium flex h-[72vh] flex-col overflow-hidden">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 bg-slate-50/70 p-3">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendMessage(q)}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 hover:border-navy-900"
            >
              {q}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-2xl whitespace-pre-line rounded-2xl px-4 py-3 text-sm ${
                  m.role === 'user'
                    ? 'bg-navy-900 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Thinking...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="flex gap-3 border-t border-slate-100 p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask for a marketing strategy, festival plan, or Instagram ideas..."
            className="input-field flex-1"
          />
          <button type="submit" disabled={sending} className="btn-gold px-5">
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
}
