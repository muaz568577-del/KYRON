import React from 'react';
import { Bot, Check, Edit3, X } from 'lucide-react';
import { useKyron } from '../context/KyronContext';

interface ApprovalCardProps {
  title: string;
  agentName: string;
  understanding: string;
  confidence: number;
  reasoning: string;
  status: 'pending' | 'approved' | 'rejected';
  onApprove: () => void;
  onEdit?: () => void;
  onReject: () => void;
  extraBadge?: string;
}

export const ApprovalCard: React.FC<ApprovalCardProps> = ({
  title,
  agentName,
  understanding,
  confidence,
  reasoning,
  status,
  onApprove,
  onEdit,
  onReject,
  extraBadge,
}) => {
  const { t } = useKyron();

  const confColor =
    confidence >= 80
      ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
      : confidence >= 60
      ? 'bg-amber-100 text-amber-900 border-amber-300'
      : 'bg-rose-100 text-rose-900 border-rose-300';

  return (
    <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EE] px-2.5 py-1 text-xs font-bold text-[#0E5A3B]">
            <Bot className="h-3.5 w-3.5" />
            {agentName}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {t('AI প্রস্তাবনা', 'AI Draft')}
          </span>
          {extraBadge && (
            <span className="rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
              {extraBadge}
            </span>
          )}
        </div>

        <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${confColor}`}>
          {t(`আত্মবিশ্বাস ${confidence}%`, `Confidence ${confidence}%`)}
        </span>
      </div>

      <h3 className="mt-3 text-base font-bold text-[#17231C]">{title}</h3>
      <p className="mt-1 text-sm text-[#17231C]">{understanding}</p>
      <p className="mt-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs text-[#52635A]">
        <strong className="text-[#17231C]">{t('কারণ:', 'Reasoning:')}</strong> {reasoning}
      </p>

      {status === 'pending' ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onApprove}
            className="touch-target inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0E5A3B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#09422B]"
          >
            <Check className="h-4 w-4" />
            {t('অনুমোদন', 'Approve')}
          </button>
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-4 py-2.5 text-sm font-semibold text-[#17231C] hover:bg-slate-100"
            >
              <Edit3 className="h-4 w-4" />
              {t('এডিট', 'Edit')}
            </button>
          )}
          <button
            type="button"
            onClick={onReject}
            className="touch-target inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-800 hover:bg-rose-100"
          >
            <X className="h-4 w-4" />
            {t('বাতিল', 'Reject')}
          </button>
        </div>
      ) : (
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
          {status === 'approved' ? t('✓ অনুমোদিত হয়েছে', '✓ Approved') : t('✕ বাতিল করা হয়েছে', '✕ Rejected')}
        </div>
      )}
    </div>
  );
};
