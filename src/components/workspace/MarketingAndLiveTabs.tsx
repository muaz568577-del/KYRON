import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  MessageCircle,
  Radio,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { bi } from '../../i18n/translations';
import { SocialPost } from '../../types/kyron';
import { AiDraftBadge, SimulatedBadge } from '../ui/Badges';

export const PostStudioTab: React.FC = () => {
  const {
    language,
    products,
    posts,
    createAiPostDraft,
    approvePost,
    publishPostSimulated,
  } = useKyron();

  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [tone, setTone] = useState<SocialPost['tone']>('friendly');
  const [scheduledFor, setScheduledFor] = useState('2026-12-02 20:00');

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    createAiPostDraft(productId, tone, scheduledFor);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('এআই পোস্ট স্টুডিও (কনটেন্ট এজেন্ট)', 'AI Post Studio (Content Agent)', language)}
            </h1>
            <SimulatedBadge label={bi('সিমুলেটেড ফেসবুক পাবলিশ', 'SIMULATED Facebook Publish', language)} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              'অনুমোদন ছাড়া প্রতিটি পোস্ট "AI Draft" হিসেবে থাকে — কখনোই স্বয়ংক্রিয়ভাবে পাবলিশ হয় না।',
              'Everything stays labelled "AI Draft" until seller-approved — zero auto-posting.',
              language
            )}
          </p>
        </div>
      </div>

      {/* Generator Form */}
      <form
        onSubmit={handleGenerate}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:grid-cols-4"
      >
        <div>
          <label className="block text-xs font-bold text-slate-600">{bi('পণ্য', 'Product', language)}</label>
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm font-semibold"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {bi(p.nameBn, p.nameEn, language)} (৳{p.retailPrice})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600">{bi('পোস্টের টোন', 'Tone', language)}</label>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value as SocialPost['tone'])}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm font-semibold"
          >
            <option value="friendly">{bi('ফ্রেন্ডলি (বন্ধুত্বপূর্ণ)', 'Friendly', language)}</option>
            <option value="festive">{bi('ফেস্টিভ (উৎসবমুখর)', 'Festive', language)}</option>
            <option value="premium">{bi('প্রিমিয়াম (অভিজাত)', 'Premium', language)}</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600">{bi('সময়সূচি', 'Schedule Slot', language)}</label>
          <input
            type="text"
            value={scheduledFor}
            onChange={(e) => setScheduledFor(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="touch-target inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700"
          >
            <Sparkles className="h-4 w-4" />
            {bi('খসড়া তৈরি করুন', 'Draft Post', language)}
          </button>
        </div>
      </form>

      {/* Drafts & Schedule Calendar List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {posts.map((post) => {
          const prod = products.find((p) => p.id === post.productId);
          return (
            <div key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {prod ? bi(prod.nameBn, prod.nameEn, language) : post.productId}
                  </span>
                  <AiDraftBadge isDraft={post.isAiDraft} />
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-slate-700">
                    {post.tone}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {post.scheduledFor}
                </span>
              </div>

              <div className="mt-3 whitespace-pre-line rounded-xl bg-[#FAF9F6] p-3.5 text-sm text-slate-800">
                {bi(post.captionBn, post.captionEn, language)}
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {post.hashtags.map((tag) => (
                  <span key={tag} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-orange-700">
                  CTA: {bi(post.ctaBn, post.ctaEn, language)}
                </span>
                <div className="flex gap-2">
                  {post.isAiDraft && (
                    <button
                      type="button"
                      onClick={() => approvePost(post.id)}
                      className="touch-target inline-flex items-center gap-1 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-4 w-4" />
                      {bi('অনুমোদন', 'Approve Draft', language)}
                    </button>
                  )}
                  {post.status !== 'simulated_published' && (
                    <button
                      type="button"
                      onClick={() => publishPostSimulated(post.id)}
                      disabled={post.isAiDraft}
                      className="touch-target inline-flex items-center gap-1 rounded-xl border border-orange-300 bg-orange-50 px-3.5 py-2 text-xs font-bold text-orange-900 hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Send className="h-4 w-4" />
                      {bi('সিমুলেটেড পাবলিশ', 'Simulated Publish', language)}
                    </button>
                  )}
                  {post.status === 'simulated_published' && (
                    <span className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-900">
                      {bi('প্রকাশিত (SIMULATED)', 'Published (SIMULATED)', language)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LiveSellingTab: React.FC = () => {
  const { language, liveSessions, products, injectLiveComment, approveLiveComment } = useKyron();
  const [selectedSessionId, setSelectedSessionId] = useState(liveSessions[0]?.id ?? '');
  const [commentAuthor, setCommentAuthor] = useState('সুমাইয়া ইসলাম');
  const [commentText, setCommentText] = useState('Jamdani saree 1ta confirm Dhaka Mirpur');

  const session = liveSessions.find((s) => s.id === selectedSessionId) ?? liveSessions[0];

  const handleInject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !commentText.trim()) return;
    injectLiveComment(session.id, commentAuthor || 'Viewer', commentText);
    setCommentText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('লাইভ সেলিং মোড (FIFO স্টক লক)', 'Live Selling Mode (Comment-Order Stock Lock)', language)}
            </h1>
            <SimulatedBadge label={bi('সিমুলেটেড ফেসবুক লাইভ স্ট্রিম', 'SIMULATED FB Live Stream', language)} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              'কমেন্ট আসার ক্রমানুযায়ী অর্ডার শনাক্ত করে স্টক রিজার্ভ করে এবং স্টক শেষ হলে "Sold Out" উত্তর খসড়া করে।',
              'Detects order keywords in real time, reserves stock in comment order, handles sold-out items, and builds post-live summaries.',
              language
            )}
          </p>
        </div>
      </div>

      {/* 3 Seeded Sessions Selector */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {liveSessions.map((ls) => (
          <button
            key={ls.id}
            type="button"
            onClick={() => setSelectedSessionId(ls.id)}
            className={`rounded-2xl border p-4 text-left transition ${
              session?.id === ls.id
                ? 'border-emerald-700 bg-emerald-50/80 shadow-sm'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  ls.status === 'live'
                    ? 'bg-rose-100 text-rose-800'
                    : ls.status === 'ended'
                    ? 'bg-slate-200 text-slate-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <Radio className="h-3 w-3" />
                {ls.status.toUpperCase()}
              </span>
              <span className="text-xs text-slate-500">{ls.startedAt}</span>
            </div>
            <div className="mt-2 font-bold text-slate-900">{bi(ls.titleBn, ls.titleEn, language)}</div>
            <div className="mt-1 text-xs text-slate-600">
              {bi('অর্ডার খসড়া:', 'Drafted orders:', language)} <b>{ls.totalDraftedOrders}</b> ·{' '}
              {bi('রিজার্ভ:', 'Reserved:', language)} <b>{ls.totalReservedUnits}</b>
            </div>
          </button>
        ))}
      </div>

      {session && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Comment Stream & Simulator */}
          <div className="space-y-4 lg:col-span-8">
            <form
              onSubmit={handleInject}
              className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm"
            >
              <h2 className="text-sm font-bold text-slate-900">
                {bi('লাইভ কমেন্ট সিমুলেট করুন', 'Simulate Live Viewer Comment', language)}
              </h2>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-4">
                <input
                  type="text"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder={bi('ক্রেতার নাম', 'Viewer Name', language)}
                  className="rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="e.g. Jamdani 1ta confirm Dhaka / Muslin dupatta 5ta"
                  className="rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm sm:col-span-2"
                />
                <button
                  type="submit"
                  className="touch-target rounded-xl bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700"
                >
                  {bi('কমেন্ট পাঠান', 'Send Comment', language)}
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCommentText('Jamdani saree 1ta Dhaka Mirpur')}
                  className="min-h-[32px] rounded-lg bg-slate-100 px-2 py-1 font-semibold hover:bg-slate-200"
                >
                  + Jamdani Order
                </button>
                <button
                  type="button"
                  onClick={() => setCommentText('Muslin dupatta 8ta lagbe!')}
                  className="min-h-[32px] rounded-lg bg-rose-50 px-2 py-1 font-semibold text-rose-800 hover:bg-rose-100"
                >
                  + Test Sold-Out Trigger (8x Muslin)
                </button>
              </div>
            </form>

            <div className="space-y-3">
              {session.comments.map((cm) => (
                <div
                  key={cm.id}
                  className={`rounded-2xl border bg-white p-4 shadow-sm ${
                    cm.soldOut ? 'border-rose-300 bg-rose-50/30' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900">{cm.author}</span>
                      <span className="ml-2 text-xs text-slate-500">{cm.timestamp}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {cm.detectedOrder && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                          {bi('অর্ডার শনাক্ত', 'Order Detected', language)}
                        </span>
                      )}
                      {cm.soldOut && (
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
                          {bi('স্টক শেষ (Sold Out)', 'Sold Out', language)}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-base font-medium text-slate-800">"{cm.text}"</p>
                  <div className="mt-2 rounded-xl bg-[#FAF9F6] p-2.5 text-xs text-slate-700">
                    <b>{bi('এআই খসড়া উত্তর:', 'AI Draft Reply:', language)}</b>{' '}
                    {bi(cm.replyDraftBn, cm.replyDraftEn, language)}
                  </div>
                  <div className="mt-3 flex justify-end">
                    {cm.status === 'pending' ? (
                      <button
                        type="button"
                        onClick={() => approveLiveComment(session.id, cm.id)}
                        className="touch-target inline-flex items-center gap-1 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-4 w-4" />
                        {cm.soldOut
                          ? bi('সোল্ড-আউট উত্তর পাঠান', 'Send Sold-Out Reply', language)
                          : bi('অনুমোদন ও স্টক রিজার্ভ', 'Approve & Reserve Stock', language)}
                      </button>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                        {cm.stockReserved
                          ? bi('স্টক রিজার্ভ সম্পন্ন', 'Stock Reserved', language)
                          : cm.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Post-Live Summary & Featured Products */}
          <div className="space-y-4 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">
                {bi('পোস্ট-লাইভ সারসংক্ষেপ', 'Post-Live Summary', language)}
              </h3>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">{bi('সর্বোচ্চ দর্শক', 'Peak Viewers', language)}</span>
                  <b>{session.peakViewers}</b>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">{bi('মোট খসড়া অর্ডার', 'Drafted Orders', language)}</span>
                  <b>{session.totalDraftedOrders}</b>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">{bi('রিজার্ভকৃত ইউনিট', 'Reserved Units', language)}</span>
                  <b className="text-emerald-800">{session.totalReservedUnits}</b>
                </div>
              </div>

              <h4 className="mt-5 text-xs font-bold uppercase text-slate-500">
                {bi('লাইভের পণ্য ও অবশিষ্ট স্টক', 'Featured Stock Status', language)}
              </h4>
              <div className="mt-2 space-y-2">
                {session.featuredProductIds.map((pid) => {
                  const p = products.find((pr) => pr.id === pid);
                  if (!p) return null;
                  const avail = p.variants.reduce((acc, v) => acc + Math.max(0, v.stock - v.reserved), 0);
                  return (
                    <div key={pid} className="flex items-center justify-between rounded-xl bg-[#FAF9F6] p-2.5 text-xs">
                      <span className="font-semibold text-slate-800">{bi(p.nameBn, p.nameEn, language)}</span>
                      <span className={`font-bold ${avail <= 3 ? 'text-rose-700' : 'text-emerald-800'}`}>
                        {avail} {bi('বাকি', 'left', language)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const MessagingTab: React.FC = () => {
  const { language, customers, askKbQuestion, sendSimulatedCustomerReply } = useKyron();
  const [kbQuery, setKbQuery] = useState('Sylhet e delivery charge koto ar return rules ki?');
  const [kbResult, setKbResult] = useState(() =>
    askKbQuestion('Sylhet e delivery charge koto ar return rules ki?')
  );
  const [bulkMessageBn, setBulkMessageBn] = useState(
    'ঈদ উপলক্ষে নতুন জামদানি ও কাতান স্টক এসেছে! অর্ডার করতে রিপ্লাই দিন।'
  );
  const [bulkConfirmChecked, setBulkConfirmChecked] = useState(false);

  const optedInCustomers = customers.filter((c) => c.consentGranted);

  const handleAskKb = (e: React.FormEvent) => {
    e.preventDefault();
    setKbResult(askKbQuestion(kbQuery));
  };

  const handleBulkSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkConfirmChecked) return;
    sendSimulatedCustomerReply('bulk-opt-in', bulkMessageBn, bulkMessageBn, true);
    setBulkConfirmChecked(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-extrabold text-slate-900">
            {bi('গ্রাহক বার্তা ও নলেজ-বেস সাপোর্ট', 'Customer Messaging & KB Support', language)}
          </h1>
          <SimulatedBadge label={bi('সিমুলেটেড মেসেজিং', 'SIMULATED Messaging', language)} />
        </div>
        <p className="mt-1 text-sm text-slate-600">
          {bi(
            'কাস্টমার কেয়ার এজেন্ট শুধুমাত্র নলেজ বেস থেকে সূত্রসহ উত্তর দেয় এবং না জানলে এসকালেট করে। বাল্ক মেসেজে সম্মতি ও অনুমোদন বাধ্যতামূলক।',
            'Customer Care Agent answers strictly from Knowledge Base with citations and escalates when unsure. Bulk campaigns require explicit approval.',
            language
          )}
        </p>
      </div>

      {/* KB Grounded Q&A Tester */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <BookOpen className="h-5 w-5 text-emerald-700" />
          {bi('কাস্টমার কেয়ার এজেন্ট (Knowledge Base পরীক্ষা)', 'Customer Care Agent (Grounded KB Test)', language)}
        </h2>
        <form onSubmit={handleAskKb} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={kbQuery}
            onChange={(e) => setKbQuery(e.target.value)}
            className="flex-1 rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm"
            placeholder={bi('গ্রাহকের প্রশ্ন লিখুন...', 'Enter buyer question...', language)}
          />
          <button
            type="submit"
            className="touch-target rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
          >
            {bi('খসড়া উত্তর দেখুন', 'Draft KB Reply', language)}
          </button>
        </form>
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => {
              const q = 'bKash payment TrxID kivabe dibo?';
              setKbQuery(q);
              setKbResult(askKbQuestion(q));
            }}
            className="min-h-[32px] rounded-lg bg-slate-100 px-2.5 py-1 font-semibold"
          >
            bKash Guide
          </button>
          <button
            type="button"
            onClick={() => {
              const q = 'Apnara ki London e international shipping koren?';
              setKbQuery(q);
              setKbResult(askKbQuestion(q));
            }}
            className="min-h-[32px] rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-900"
          >
            Out-of-Scope Question (Triggers Escalation)
          </button>
        </div>

        <div
          className={`mt-4 rounded-xl border p-4 text-sm ${
            kbResult.escalated
              ? 'border-amber-300 bg-amber-50 text-amber-950'
              : 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
          }`}
        >
          <div className="font-bold">
            {kbResult.escalated
              ? bi('সেলারের কাছে এসকালেট করা হয়েছে (কোনো অনুমান নয়)', 'Escalated to Seller (Refused to Guess)', language)
              : bi('নলেজ বেস থেকে সূত্রসহ উত্তর:', 'Grounded Knowledge Base Reply:', language)}
          </div>
          <p className="mt-1 whitespace-pre-line">{bi(kbResult.replyBn, kbResult.replyEn, language)}</p>
        </div>
      </div>

      {/* Bilingual Quick Templates */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          {
            titleBn: 'অর্ডার কনফার্মেশন টেমপ্লেট',
            titleEn: 'Order Confirmation Template',
            bn: 'আসসালামু আলাইকুম! আপনার অর্ডার কনফার্ম হয়েছে। কুরিয়ার বুকিংয়ের পর ট্র্যাকিং নম্বর দেওয়া হবে।',
            en: 'Assalamu Alaikum! Your order is confirmed. We will share your courier tracking ID once dispatched.',
          },
          {
            titleBn: 'পেমেন্ট রিকনসিলিয়েশন অনুরোধ',
            titleEn: 'TrxID Verification Request',
            bn: 'আপনার বিকাশ/নগদ পেমেন্টের TrxID ও প্রেরক নম্বরটি অনুগ্রহ করে শেয়ার করুন যেন অর্ডার নিশ্চিত করতে পারি।',
            en: 'Please share your bKash/Nagad TrxID and sender number so our team can verify your payment.',
          },
        ].map((tpl, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-bold text-slate-900">
                <MessageCircle className="h-4 w-4 text-emerald-700" />
                {bi(tpl.titleBn, tpl.titleEn, language)}
              </h3>
              <button
                type="button"
                onClick={() => sendSimulatedCustomerReply('cust-01', tpl.bn, tpl.en, false)}
                className="min-h-[38px] rounded-lg bg-emerald-800 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700"
              >
                {bi('টেস্ট পাঠান', 'Send Test', language)}
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-700">{bi(tpl.bn, tpl.en, language)}</p>
          </div>
        ))}
      </div>

      {/* Explicit-Approval Bulk Message */}
      <form
        onSubmit={handleBulkSend}
        className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Users className="h-5 w-5 text-orange-600" />
            {bi('বাল্ক প্রমোশন বার্তা (সম্মতি ও স্পষ্ট অনুমোদন সাপেক্ষে)', 'Bulk Campaign Message (Opt-In + Explicit Approval)', language)}
          </h2>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
            {optedInCustomers.length}/{customers.length}{' '}
            {bi('সম্মতিপ্রাপ্ত গ্রাহক', 'Opted-in Buyers', language)}
          </span>
        </div>

        <textarea
          rows={2}
          value={bulkMessageBn}
          onChange={(e) => setBulkMessageBn(e.target.value)}
          className="mt-3 w-full rounded-xl border border-slate-300 bg-[#FAF9F6] p-3 text-sm"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={bulkConfirmChecked}
              onChange={(e) => setBulkConfirmChecked(e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-emerald-700"
            />
            {bi(
              `আমি নিশ্চিত করছি যে শুধু সম্মতিপ্রাপ্ত ${optedInCustomers.length} জন গ্রাহককে পাঠাতে চাই`,
              `I explicitly approve sending to ${optedInCustomers.length} consented buyers`,
              language
            )}
          </label>
          <button
            type="submit"
            disabled={!bulkConfirmChecked}
            className="touch-target rounded-xl bg-orange-600 px-5 py-2 text-sm font-bold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {bi('বাল্ক মেসেজ পাঠান (SIMULATED)', 'Send Approved Broadcast (SIMULATED)', language)}
          </button>
        </div>
      </form>
    </div>
  );
};
