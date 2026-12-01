import React from 'react';
import { Radio, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';

export const LiveSellingView: React.FC = () => {
  const { t, liveSessions, reserveLiveComment } = useKyron();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Radio className="h-6 w-6 text-rose-600" />
            {t('লাইভ সেলিং মোড (৩টি সেশন)', 'Live Selling Mode (3 Sessions)')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'কমেন্টের ক্রম অনুযায়ী স্টক রিজার্ভ হয় এবং সোল্ড-আউট হলে স্বয়ংক্রিয়ভাবে সতর্ক করে।',
              'Detects order keywords, reserves stock in comment order, and handles sold-out.'
            )}
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          SIMULATED FACEBOOK LIVE STREAM
        </span>
      </div>

      <div className="space-y-6">
        {liveSessions.map((session) => (
          <div key={session.id} className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    session.status === 'live'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {session.status === 'live' ? t('● লাইভ চলছে', '● LIVE') : t('সমাপ্ত', 'ENDED')}
                </span>
                <h2 className="mt-2 text-lg font-bold text-[#17231C]">
                  {t(session.titleBn, session.titleEn)}
                </h2>
                <p className="text-xs text-[#52635A]">
                  {session.startedAt} • {t(`দর্শক: ${session.viewers}`, `Viewers: ${session.viewers}`)}
                </p>
              </div>
            </div>

            {session.comments.length > 0 ? (
              <div className="mt-4 space-y-3">
                {session.comments.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-3 rounded-xl bg-[#FAF8F5] p-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#17231C]">
                        {c.author} <span className="text-xs font-normal text-[#52635A]">({c.timestamp})</span>
                      </p>
                      <p className="text-sm text-[#17231C]">“{c.text}”</p>
                      {c.replyDraftBn && (
                        <p className="mt-1 text-xs text-[#0E5A3B]">
                          <strong>AI Reply Draft:</strong> {t(c.replyDraftBn, c.replyDraftEn || '')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {c.status === 'reserved' ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900">
                          <CheckCircle2 className="h-4 w-4" />
                          {t('রিজার্ভড', 'Reserved')}
                        </span>
                      ) : c.status === 'sold_out' ? (
                        <span className="inline-flex items-center gap-1 rounded-xl bg-rose-100 px-3 py-1.5 text-xs font-bold text-rose-900">
                          <AlertTriangle className="h-4 w-4" />
                          {t('সোল্ড আউট', 'Sold Out')}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => reserveLiveComment(session.id, c.id)}
                          className="rounded-xl bg-[#0E5A3B] px-3 py-2 text-xs font-bold text-white hover:bg-[#09422B]"
                        >
                          {t('স্টক রিজার্ভ করুন', 'Reserve Stock')}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#52635A]">
                {t('পোস্ট-লাইভ সামারি সংরক্ষিত হয়েছে।', 'Post-live summary archived.')}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
