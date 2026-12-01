import React, { useState } from 'react';
import { MessageSquare, Send, ShieldAlert } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { ApprovalCard } from '../../components/ApprovalCard';
import { Channel } from '../../types/kyron';

export const OrderInboxView: React.FC = () => {
  const {
    t,
    conversations,
    addIncomingMessage,
    approveMessageOrder,
    rejectMessageOrder,
  } = useKyron();

  const [filter, setFilter] = useState<'all' | 'pending_approval' | 'escalated' | 'approved'>('all');
  const [channel, setChannel] = useState<Channel>('whatsapp');
  const [senderName, setSenderName] = useState('Tasnim Akter');
  const [senderPhone, setSenderPhone] = useState('01712345678');
  const [newText, setNewText] = useState(
    'Apu 2ta jamdani saree lagbe maroon color, Mirpur 10 e pathaben, bkash korbo'
  );
  const [toast, setToast] = useState('');

  const filtered = conversations.filter((c) => (filter === 'all' ? true : c.status === filter));

  const handleSimulateIncoming = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    const created = addIncomingMessage(newText, channel, senderName, senderPhone);
    setToast(
      t(
        `নতুন মেসেজ পার্স হয়েছে (${created.parsedDraft?.confidence}% আত্মবিশ্বাস)!`,
        `New message parsed (${created.parsedDraft?.confidence}% confidence)!`
      )
    );
    setNewText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#17231C]">
            {t('ইউনিফায়েড অর্ডার ইনবক্স', 'Unified Order Inbox')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'WhatsApp, Messenger ও Facebook কমেন্ট (SIMULATED) থেকে AI বাংলিশ অর্ডার পার্সিং',
              'AI Banglish order parsing from SIMULATED WhatsApp, Messenger & Facebook comments'
            )}
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          SIMULATED ADAPTERS: WhatsApp / Messenger / FB
        </span>
      </div>

      {/* Live Banglish Parser Simulator */}
      <form
        onSubmit={handleSimulateIncoming}
        className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm sm:p-5"
      >
        <h2 className="flex items-center gap-2 text-base font-bold text-[#0E5A3B]">
          <MessageSquare className="h-5 w-5" />
          {t('নতুন ইনকামিং মেসেজ টেস্ট করুন (বাংলিশ / বাংলা)', 'Simulate Incoming Banglish / Bangla Message')}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as Channel)}
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
            aria-label="Channel"
          >
            <option value="whatsapp">WhatsApp (SIMULATED)</option>
            <option value="messenger">Messenger (SIMULATED)</option>
            <option value="fb_comment">FB Comment (SIMULATED)</option>
          </select>
          <input
            type="text"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder={t('ক্রেতার নাম', 'Buyer name')}
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={senderPhone}
            onChange={(e) => setSenderPhone(e.target.value)}
            placeholder="017XXXXXXXX"
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
          />
        </div>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder={t('বাংলিশ অর্ডার মেসেজ লিখুন...', 'Type a Banglish order message...')}
            className="flex-1 rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="touch-target inline-flex items-center justify-center gap-2 rounded-xl bg-[#D96B27] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#B95417]"
          >
            <Send className="h-4 w-4" />
            {t('পার্স করুন', 'Parse Message')}
          </button>
        </div>
        {toast && (
          <p className="mt-2 text-sm font-semibold text-[#0E5A3B]" role="status">
            {toast}
          </p>
        )}
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', 'সবগুলো (40+)', 'All'],
            ['pending_approval', 'অনুমোদন বাকি', 'Pending Approval'],
            ['escalated', 'মানব যাচাই', 'Escalated'],
            ['approved', 'অনুমোদিত', 'Approved'],
          ] as const
        ).map(([key, bn, en]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              filter === key
                ? 'bg-[#0E5A3B] text-white'
                : 'border border-[#E2DDD5] bg-white text-[#17231C]'
            }`}
          >
            {t(bn, en)}
          </button>
        ))}
      </div>

      {/* Conversation List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.slice(0, 16).map((msg) => {
          const draft = msg.parsedDraft;
          return (
            <div key={msg.id} className="space-y-3 rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#52635A]">
                <span className="font-bold uppercase text-[#0E5A3B]">
                  {msg.channel} • {msg.customerName} ({msg.phone})
                </span>
                <span>{msg.timestamp}</span>
              </div>
              <p className="rounded-xl bg-[#FAF8F5] p-3 text-sm font-medium text-[#17231C]">
                “{msg.text}”
              </p>

              {draft?.promptInjectionDetected && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-bold text-rose-900">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  {t(
                    'প্রম্পট ইনজেকশন শনাক্ত হয়েছে — ক্রেতার মেসেজ শুধু ডেটা হিসেবে দেখা হয়েছে।',
                    'Prompt-injection blocked — customer text treated strictly as untrusted data.'
                  )}
                </div>
              )}

              {draft && (
                <ApprovalCard
                  title={`${draft.productName} (${draft.variantName}) × ${draft.quantity} — ${draft.district} (${draft.paymentMethod})`}
                  agentName="Order Parser Agent"
                  understanding={t(
                    `মোট আনুমানিক: ৳${(draft.unitPrice * draft.quantity).toLocaleString()} + ডেলিভারি`,
                    `Subtotal: ৳${(draft.unitPrice * draft.quantity).toLocaleString()} + delivery`
                  )}
                  confidence={draft.confidence}
                  reasoning={t(draft.reasoningBn, draft.reasoningEn)}
                  status={
                    msg.status === 'approved'
                      ? 'approved'
                      : msg.status === 'rejected'
                      ? 'rejected'
                      : 'pending'
                  }
                  extraBadge={draft.needsHumanReview ? t('মানব যাচাই প্রয়োজন', 'Needs Human Review') : undefined}
                  onApprove={() => {
                    const ord = approveMessageOrder(msg.id);
                    if (ord) {
                      setToast(
                        t(
                          `অর্ডার ${ord.id} অনুমোদিত এবং স্টক রিজার্ভ হয়েছে!`,
                          `Order ${ord.id} approved & stock reserved!`
                        )
                      );
                    }
                  }}
                  onReject={() => rejectMessageOrder(msg.id)}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
