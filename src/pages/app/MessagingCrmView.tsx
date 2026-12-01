import React, { useState } from 'react';
import { MessageCircle, Users, ShieldCheck } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { answerFromKnowledgeBase } from '../../utils/aiParser';

export const MessagingCrmView: React.FC<{ initialMode?: 'messaging' | 'crm' }> = ({
  initialMode = 'messaging',
}) => {
  const { t, customers, kbDocs, maskPII, persona } = useKyron();
  const [mode, setMode] = useState<'messaging' | 'crm'>(initialMode);
  const [query, setQuery] = useState('Dhaka delivery charge koto?');
  const [kbResult, setKbResult] = useState(() => answerFromKnowledgeBase('Dhaka delivery charge koto?', kbDocs));
  const [bulkSentToast, setBulkSentToast] = useState('');

  const handleTestCare = (e: React.FormEvent) => {
    e.preventDefault();
    setKbResult(answerFromKnowledgeBase(query, kbDocs));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('messaging')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${
              mode === 'messaging'
                ? 'bg-[#0E5A3B] text-white'
                : 'border border-[#E2DDD5] bg-white text-[#17231C]'
            }`}
          >
            <MessageCircle className="h-4 w-4" />
            {t('কাস্টমার মেসেজিং', 'Customer Messaging')}
          </button>
          <button
            type="button"
            onClick={() => setMode('crm')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${
              mode === 'crm'
                ? 'bg-[#0E5A3B] text-white'
                : 'border border-[#E2DDD5] bg-white text-[#17231C]'
            }`}
          >
            <Users className="h-4 w-4" />
            {t('কাস্টমার CRM (৩০ জন)', 'Customer CRM (30)')}
          </button>
        </div>

        {persona !== 'seller' && (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t(`PII মাস্কিং চালু (${persona})`, `PII Masking Active (${persona})`)}
          </span>
        )}
      </div>

      {mode === 'messaging' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Customer Care KB Agent */}
          <form
            onSubmit={handleTestCare}
            className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-bold text-[#0E5A3B]">
              {t('Customer Care Agent (শুধুমাত্র KB থেকে উত্তর)', 'Customer Care Agent (KB-Grounded)')}
            </h2>
            <p className="mt-1 text-xs text-[#52635A]">
              {t(
                'নলেজ বেসের বাইরে কোনো উত্তর অনুমান করে না — না থাকলে সেলারের কাছে এসকেলেট করে।',
                'Never guesses outside the Knowledge Base — escalates unknown questions to seller.'
              )}
            </p>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
                placeholder={t('প্রশ্ন লিখুন...', 'Ask delivery, return, payment, or size...')}
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white"
              >
                {t('টেস্ট', 'Test')}
              </button>
            </div>

            <div
              className={`mt-4 rounded-xl p-3 text-sm ${
                kbResult.found ? 'bg-emerald-50 text-emerald-950' : 'bg-amber-50 text-amber-950'
              }`}
            >
              <p className="font-bold">
                {kbResult.found
                  ? t('✓ নলেজ বেস থেকে উদ্ধৃত:', '✓ Cited from Knowledge Base:')
                  : t('⚠ এসকেলেট করা হয়েছে:', '⚠ Escalated to Seller:')}
              </p>
              <p className="mt-1">{t(kbResult.replyBn, kbResult.replyEn)}</p>
            </div>
          </form>

          {/* Bulk Message Approval Gate */}
          <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#17231C]">
              {t('বাল্ক মেসেজ টেমপ্লেট (সম্মতি-ভিত্তিক)', 'Bulk Message Templates (Consent-Gated)')}
            </h2>
            <p className="mt-1 text-xs text-[#52635A]">
              {t(
                'বাল্ক মেসেজ সবসময় সম্মতি (consent) যাচাই করে এবং অনুমোদন ছাড়া পাঠানো যায় না।',
                'Bulk messages filter by consent and always require explicit seller approval.'
              )}
            </p>
            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-[#FAF8F5] p-3 text-sm">
                <p className="font-bold text-[#0E5A3B]">
                  {t('শীতকালীন রিস্টক অ্যালার্ট', 'Winter Restock Alert')}
                </p>
                <p className="mt-1 text-xs text-[#52635A]">
                  {t(
                    `সম্মতিপ্রাপ্ত ক্রেতা: ${customers.filter((c) => c.consentMarketing).length} জন`,
                    `Consented buyers: ${customers.filter((c) => c.consentMarketing).length}`
                  )}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setBulkSentToast(
                      t(
                        'অনুমোদনের জন্য Approval Center-এ পাঠানো হয়েছে (SIMULATED)।',
                        'Queued in Approval Center for explicit approval (SIMULATED).'
                      )
                    )
                  }
                  className="mt-2 rounded-xl bg-[#D96B27] px-4 py-2 text-xs font-bold text-white"
                >
                  {t('অনুমোদনের জন্য পাঠান', 'Queue for Approval')}
                </button>
              </div>
              {bulkSentToast && <p className="text-xs font-bold text-[#0E5A3B]">{bulkSentToast}</p>}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {customers.map((c) => (
            <div key={c.id} className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-[#17231C]">{c.name}</h3>
                  <p className="font-mono text-xs text-[#52635A]">{maskPII(c.phone)}</p>
                </div>
                <div className="flex gap-1">
                  {c.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        tag === 'VIP'
                          ? 'bg-emerald-100 text-emerald-900'
                          : tag === 'risky'
                          ? 'bg-rose-100 text-rose-900'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-xs text-[#52635A]">
                {c.district} • {maskPII(c.address)}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#0E5A3B]">
                {t(`অর্ডার: ${c.totalOrders} • মোট খরচ: ৳${c.totalSpent.toLocaleString()}`, `Orders: ${c.totalOrders} • Spent: ৳${c.totalSpent.toLocaleString()}`)}
              </p>
              <p className="mt-1 text-xs text-[#52635A]">
                {t('মার্কেটিং সম্মতি:', 'Consent:')}{' '}
                <strong>{c.consentMarketing ? t('হ্যাঁ', 'Yes') : t('না', 'Opt-out')}</strong>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
