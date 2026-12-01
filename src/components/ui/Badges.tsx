import React from 'react';
import { AlertTriangle, Check, Edit3, ShieldAlert, Sparkles, X } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { bi } from '../../i18n/translations';

export const SimulatedBadge: React.FC<{ label?: string }> = ({ label }) => {
  const { language } = useKyron();
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900"
      title={bi('এটি একটি সিমুলেটেড ডেমো অ্যাডাপ্টার — কোনো আসল টাকা বা মেসেজ যায় না', 'Simulated demo adapter — no real money or messages move', language)}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
      {label ?? bi('সিমুলেটেড', 'SIMULATED', language)}
    </span>
  );
};

export const AiDraftBadge: React.FC<{ isDraft?: boolean }> = ({ isDraft = true }) => {
  const { language } = useKyron();
  if (!isDraft) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900">
        <Check className="h-3.5 w-3.5" />
        {bi('সেলার অনুমোদিত', 'Seller Approved', language)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-900">
      <Sparkles className="h-3.5 w-3.5" />
      {bi('এআই খসড়া', 'AI Draft', language)}
    </span>
  );
};

export const ConfidenceBadge: React.FC<{ score: number }> = ({ score }) => {
  const { language } = useKyron();
  const color =
    score >= 80
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : score >= 65
      ? 'bg-amber-100 text-amber-900 border-amber-300'
      : 'bg-rose-100 text-rose-900 border-rose-300';
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${color}`}>
      {bi('কনফিডেন্স', 'Confidence', language)}: {score}%
    </span>
  );
};

export const RiskBadge: React.FC<{ score: number; level: 'low' | 'medium' | 'high' }> = ({ score, level }) => {
  const { language } = useKyron();
  const cls =
    level === 'high'
      ? 'bg-rose-100 text-rose-900 border-rose-300'
      : level === 'medium'
      ? 'bg-amber-100 text-amber-900 border-amber-300'
      : 'bg-emerald-100 text-emerald-900 border-emerald-300';
  const label =
    level === 'high'
      ? bi('উচ্চ ঝুঁকি (সাজেস্ট-অনলি)', 'High Risk (Suggest-Only)', language)
      : level === 'medium'
      ? bi('মাঝারি ঝুঁকি', 'Medium Risk', language)
      : bi('কম ঝুঁকি', 'Low Risk', language);

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
      {level === 'high' && <AlertTriangle className="h-3.5 w-3.5" />}
      {label} · {score}/100
    </span>
  );
};

interface ApprovalCardProps {
  title: string;
  agentName: string;
  understanding: string;
  reasoning: string;
  confidence: number;
  status: 'pending' | 'approved' | 'edited_approved' | 'rejected';
  promptInjectionDetected?: boolean;
  timestamp: string;
  rawSnippet?: string;
  onApprove: () => void;
  onEdit?: () => void;
  onReject: () => void;
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({
  title,
  agentName,
  understanding,
  reasoning,
  confidence,
  status,
  promptInjectionDetected,
  timestamp,
  rawSnippet,
  onApprove,
  onEdit,
  onReject,
}) => {
  const { language } = useKyron();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <AiDraftBadge isDraft={status === 'pending'} />
            <ConfidenceBadge score={confidence} />
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            {agentName} · {timestamp}
          </p>
        </div>
        {status !== 'pending' && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              status === 'rejected'
                ? 'bg-rose-100 text-rose-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {status === 'rejected'
              ? bi('বাতিলকৃত', 'Rejected', language)
              : status === 'edited_approved'
              ? bi('সম্পাদনা ও অনুমোদিত', 'Edited & Approved', language)
              : bi('অনুমোদিত', 'Approved', language)}
          </span>
        )}
      </div>

      {promptInjectionDetected && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
          <span>
            {bi(
              'প্রম্পট-ইনজেকশন প্রতিরক্ষা: বার্তার ভেতরের নির্দেশনা উপেক্ষা করা হয়েছে।',
              'Prompt-Injection Defense: Untrusted instructions in customer message were neutralized.',
              language
            )}
          </span>
        </div>
      )}

      <div className="mt-3 space-y-2 rounded-xl bg-[#FAF9F6] p-3 text-sm">
        <div>
          <span className="font-semibold text-emerald-900">
            {bi('এআই যা বুঝেছে:', 'AI Understanding:', language)}{' '}
          </span>
          <span className="text-slate-800">{understanding}</span>
        </div>
        <div>
          <span className="font-semibold text-slate-700">
            {bi('যুক্তি:', 'Reasoning:', language)}{' '}
          </span>
          <span className="text-slate-600">{reasoning}</span>
        </div>
        {rawSnippet && (
          <div className="border-t border-slate-200 pt-2 text-xs text-slate-500">
            <span className="font-semibold">{bi('মূল বার্তা:', 'Source Message:', language)} </span>
            <span className="italic">"{rawSnippet}"</span>
          </div>
        )}
      </div>

      {status === 'pending' && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onApprove}
            aria-label={bi('অনুমোদন করুন', 'Approve AI proposal', language)}
            className="touch-target inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 sm:flex-initial"
          >
            <Check className="h-4 w-4" />
            {bi('অনুমোদন', 'Approve', language)}
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label={bi('সম্পাদনা করুন', 'Edit before approving', language)}
              className="touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Edit3 className="h-4 w-4" />
              {bi('সম্পাদনা', 'Edit', language)}
            </button>
          )}
          <button
            type="button"
            onClick={onReject}
            aria-label={bi('বাতিল করুন', 'Reject AI proposal', language)}
            className="touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-800 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
            {bi('বাতিল', 'Reject', language)}
          </button>
        </div>
      )}
    </div>
  );
};
