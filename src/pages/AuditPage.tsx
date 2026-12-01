import React, { useState } from 'react';
import { ShieldCheck, FileCheck2, AlertTriangle } from 'lucide-react';
import { TopNav } from '../components/TopNav';
import { useKyron } from '../context/KyronContext';

export const AuditPage: React.FC = () => {
  const { t, auditLog, verifyAuditIntegrity } = useKyron();
  const [checkResult, setCheckResult] = useState<{ valid: boolean; brokenIndex: number | null } | null>(null);

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />
      <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
              <FileCheck2 className="h-6 w-6 text-[#0E5A3B]" />
              {t('অ্যাপেন্ড-অনলি হ্যাশ-চেইনড অডিট লগ', 'Append-Only Hash-Chained Audit Log')}
            </h1>
            <p className="text-sm text-[#52635A]">
              {t(
                'প্রতিটি AI ও সেলার অ্যাকশন পূর্ববর্তী হ্যাশের সাথে যুক্ত থাকে — কোনো পরিবর্তন হলে সাথে সাথে ধরা পড়ে।',
                'Every AI and seller action is chained to the previous hash for tamper-evident accountability.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCheckResult(verifyAuditIntegrity())}
            className="touch-target inline-flex items-center gap-2 rounded-xl bg-[#0E5A3B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#09422B]"
          >
            <ShieldCheck className="h-4 w-4" />
            {t('চেইন অখণ্ডতা যাচাই করুন', 'Verify Hash-Chain Integrity')}
          </button>
        </div>

        {checkResult && (
          <div
            className={`flex items-center gap-2 rounded-2xl border p-4 text-sm font-bold ${
              checkResult.valid
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-rose-300 bg-rose-50 text-rose-900'
            }`}
          >
            {checkResult.valid ? (
              <>
                <ShieldCheck className="h-5 w-5" />
                {t(
                  `✓ সম্পূর্ণ অডিট চেইন (${auditLog.length}টি এন্ট্রি) অক্ষত ও যাচাইকৃত!`,
                  `✓ Full audit chain (${auditLog.length} entries) intact & verified!`
                )}
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5" />
                {`Tampering detected at index ${checkResult.brokenIndex}`}
              </>
            )}
          </div>
        )}

        <div className="overflow-x-auto rounded-2xl border border-[#E2DDD5] bg-white shadow-sm">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#FAF8F5] text-xs uppercase text-[#52635A]">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">{t('সময়', 'Time')}</th>
                <th className="px-3 py-2.5">{t('অ্যাক্টর', 'Actor')}</th>
                <th className="px-3 py-2.5">{t('অ্যাকশন', 'Action')}</th>
                <th className="px-3 py-2.5">{t('বিবরণ', 'Details')}</th>
                <th className="px-3 py-2.5">Prev Hash → Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD5]">
              {auditLog
                .slice()
                .reverse()
                .map((e) => (
                  <tr key={e.id}>
                    <td className="px-3 py-2 font-mono font-bold">{e.index}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{e.timestamp}</td>
                    <td className="px-3 py-2 font-semibold text-[#0E5A3B]">{e.actor}</td>
                    <td className="px-3 py-2 font-mono text-xs">{e.action}</td>
                    <td className="px-3 py-2">{e.details}</td>
                    <td className="px-3 py-2 font-mono text-[11px] text-[#52635A]">
                      {e.previousHash.slice(0, 8)} → <strong className="text-[#17231C]">{e.hash.slice(0, 10)}</strong>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};
