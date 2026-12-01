import React, { useState } from 'react';
import { CreditCard, CheckCircle2, AlertCircle } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { Order } from '../../types/kyron';

export const PaymentsView: React.FC = () => {
  const { t, orders, matchPaymentTrx } = useKyron();
  const [selectedOrderId, setSelectedOrderId] = useState(
    orders.find((o) => o.paymentStatus !== 'paid')?.id || orders[0]?.id || ''
  );
  const [trxInput, setTrxInput] = useState('TRX99812BD');
  const [method, setMethod] = useState<Order['paymentMethod']>('bKash');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const paidTotal = orders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const dueTotal = orders
    .filter((o) => o.paymentStatus !== 'paid' && o.status !== 'rejected')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const mismatchCount = orders.filter((o) => o.paymentStatus === 'mismatch').length;

  const handleMatch = (e: React.FormEvent) => {
    e.preventDefault();
    const res = matchPaymentTrx(selectedOrderId, trxInput, method);
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <CreditCard className="h-6 w-6 text-[#0E5A3B]" />
            {t('পেমেন্ট ট্র্যাকিং ও TrxID রিকনসিলিয়েশন', 'Payment Tracking & TrxID Reconciliation')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'bKash, Nagad, Bank ও COD — সম্পূর্ণ সিমুলেটেড অ্যাডাপ্টার, কোনো আসল টাকা লেনদেন হয় না।',
              'bKash, Nagad, Bank & COD — fully SIMULATED adapters; no real money moves.'
            )}
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          SIMULATED bKash / Nagad ADAPTER
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
          <p className="text-xs font-semibold text-[#52635A]">{t('মোট পরিশোধিত', 'Total Reconciled Paid')}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0E5A3B]">৳{paidTotal.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
          <p className="text-xs font-semibold text-[#52635A]">{t('বকেয়া (COD / Pending)', 'Due Ledger')}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#D96B27]">৳{dueTotal.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
          <p className="text-xs font-semibold text-[#52635A]">{t('অমিল / ফ্ল্যাগড', 'Mismatches Flagged')}</p>
          <p className="mt-1 text-2xl font-extrabold text-rose-700">{mismatchCount}</p>
        </div>
      </div>

      {/* TrxID Matcher */}
      <form
        onSubmit={handleMatch}
        className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm"
      >
        <h2 className="text-base font-bold text-[#17231C]">
          {t('Payment Agent: TrxID ম্যাচিং করুন', 'Payment Agent: Match Pasted TrxID')}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
          <select
            value={selectedOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
            aria-label="Order"
          >
            {orders.slice(0, 20).map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} — {o.customerName} (৳{o.totalAmount}) [{o.paymentStatus}]
              </option>
            ))}
          </select>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as Order['paymentMethod'])}
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
            aria-label="Payment method"
          >
            <option value="bKash">bKash (SIMULATED)</option>
            <option value="Nagad">Nagad (SIMULATED)</option>
            <option value="Bank">Bank Transfer (SIMULATED)</option>
          </select>
          <input
            type="text"
            value={trxInput}
            onChange={(e) => setTrxInput(e.target.value)}
            placeholder="e.g. TRX99812BD or TRX8900BD"
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="touch-target rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white hover:bg-[#09422B]"
          >
            {t('TrxID যাচাই করুন', 'Match TrxID')}
          </button>
        </div>
        {feedback && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${
              feedback.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'
            }`}
          >
            {feedback.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {feedback.text}
          </div>
        )}
      </form>

      {/* Ledger Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E2DDD5] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FAF8F5] text-xs uppercase text-[#52635A]">
            <tr>
              <th className="px-4 py-3">{t('অর্ডার', 'Order')}</th>
              <th className="px-4 py-3">{t('ক্রেতা', 'Customer')}</th>
              <th className="px-4 py-3">{t('মাধ্যম', 'Method')}</th>
              <th className="px-4 py-3">TrxID</th>
              <th className="px-4 py-3">{t('টাকা', 'Amount')}</th>
              <th className="px-4 py-3">{t('অবস্থা', 'Status')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DDD5]">
            {orders.slice(0, 15).map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-bold text-[#0E5A3B]">{o.id}</td>
                <td className="px-4 py-3">{o.customerName}</td>
                <td className="px-4 py-3">{o.paymentMethod}</td>
                <td className="px-4 py-3 font-mono text-xs">{o.trxId || '—'}</td>
                <td className="px-4 py-3 font-semibold">৳{o.totalAmount.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      o.paymentStatus === 'paid'
                        ? 'bg-emerald-100 text-emerald-900'
                        : o.paymentStatus === 'mismatch'
                        ? 'bg-rose-100 text-rose-900'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {o.paymentStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
