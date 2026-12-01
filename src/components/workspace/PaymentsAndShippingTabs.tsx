import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CreditCard,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { bi, formatBDT } from '../../i18n/translations';
import { CourierProvider, PaymentMethod, ShipmentRecord } from '../../types/kyron';
import { RiskBadge, SimulatedBadge } from '../ui/Badges';

export const PaymentsTab: React.FC = () => {
  const { language, orders, payments, submitTrxIdForOrder, reconcilePayment } = useKyron();

  const candidateOrders = orders.slice(0, 20);
  const [selectedOrderId, setSelectedOrderId] = useState(candidateOrders[0]?.id ?? '');
  const [method, setMethod] = useState<PaymentMethod>('bkash');
  const [trxInput, setTrxInput] = useState('BK99221144');
  const [amountInput, setAmountInput] = useState<number>(candidateOrders[0]?.total ?? 1000);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? candidateOrders[0];

  const handleSubmitTrx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || !trxInput.trim()) return;
    submitTrxIdForOrder(selectedOrder.id, method, trxInput, amountInput);
  };

  const matchedTotal = payments
    .filter((p) => p.status === 'matched')
    .reduce((s, p) => s + p.claimedAmount, 0);
  const codDueTotal = payments
    .filter((p) => p.status === 'cod_due')
    .reduce((s, p) => s + p.expectedAmount, 0);
  const flaggedCount = payments.filter((p) => p.status === 'mismatch' || p.status === 'duplicate').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('পেমেন্ট ট্র্যাকিং ও TrxID রিকনসিলিয়েশন', 'Payment Tracking & TrxID Reconciliation', language)}
            </h1>
            <SimulatedBadge label={bi('সিমুলেটেড বিকাশ / নগদ / ব্যাংক', 'SIMULATED bKash / Nagad / Bank', language)} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              'সব পেমেন্ট অ্যাডাপ্টার সম্পূর্ণ সিমুলেটেড। TrxID পেস্ট করলে পেমেন্ট এজেন্ট ডুপ্লিকেট ও টাকার গরমিল ধরে দেয়।',
              'All payment gateways are clearly SIMULATED adapters. Paste a TrxID to match orders and catch duplicates/mismatches.',
              language
            )}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">
            {bi('মিলিত পেমেন্ট (SIMULATED)', 'Matched Payments (SIMULATED)', language)}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-800">{formatBDT(matchedTotal, language)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">
            {bi('বাকি COD লেজার', 'COD Due Ledger', language)}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">{formatBDT(codDueTotal, language)}</div>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 shadow-sm">
          <div className="text-xs font-semibold text-rose-800">
            {bi('অসঙ্গতি / ডুপ্লিকেট ফ্ল্যাগ', 'Flagged Mismatches / Duplicates', language)}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-rose-900">{flaggedCount}</div>
        </div>
      </div>

      {/* Paste TrxID Form */}
      <form
        onSubmit={handleSubmitTrx}
        className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm"
      >
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <CreditCard className="h-5 w-5 text-emerald-700" />
          {bi('TrxID পেস্ট করে অর্ডারের সাথে মিলান', 'Paste TrxID to Match Order (Payment Agent)', language)}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={selectedOrderId}
            onChange={(e) => {
              const ord = orders.find((o) => o.id === e.target.value);
              setSelectedOrderId(e.target.value);
              if (ord) setAmountInput(ord.total);
            }}
            aria-label="Order to reconcile"
            className="rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm font-semibold"
          >
            {candidateOrders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.orderNumber} · {o.customerName} (৳{o.total})
              </option>
            ))}
          </select>

          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as PaymentMethod)}
            aria-label="Payment method"
            className="rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm font-semibold"
          >
            <option value="bkash">bKash (SIMULATED)</option>
            <option value="nagad">Nagad (SIMULATED)</option>
            <option value="bank">Bank Transfer (SIMULATED)</option>
          </select>

          <input
            type="text"
            value={trxInput}
            onChange={(e) => setTrxInput(e.target.value)}
            placeholder="TrxID (e.g. BK9X4M2P8Q)"
            className="rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 font-mono-code text-sm"
          />

          <input
            type="number"
            value={amountInput}
            onChange={(e) => setAmountInput(Number(e.target.value))}
            placeholder="Amount ৳"
            className="rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-sm"
          />

          <button
            type="submit"
            className="touch-target rounded-xl bg-orange-600 px-4 py-2 text-sm font-bold text-white hover:bg-orange-700"
          >
            {bi('যাচাই ও মিলান', 'Verify TrxID', language)}
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {bi(
            'টিপ: ডুপ্লিকেট পরীক্ষা করতে "BK104500" লিখুন, বা টাকার পরিমাণ পরিবর্তন করে মিসম্যাচ পরীক্ষা করুন।',
            'Tip: Enter "BK104500" to test duplicate TrxID detection, or change the amount to test mismatch flagging.',
            language
          )}
        </p>
      </form>

      {/* Reconciliation Ledger */}
      <div className="space-y-3">
        {payments.map((pay) => (
          <div
            key={pay.id}
            className={`rounded-2xl border bg-white p-4 shadow-sm ${
              pay.status === 'duplicate' || pay.status === 'mismatch'
                ? 'border-rose-300 bg-rose-50/30'
                : 'border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-slate-900">{pay.orderNumber}</span>
                  <span className="text-sm font-semibold text-slate-700">{pay.customerName}</span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold uppercase text-slate-700">
                    {pay.method}
                  </span>
                  <span className="rounded bg-slate-900 px-2 py-0.5 font-mono-code text-xs text-white">
                    {pay.trxId}
                  </span>
                </div>
                <div className="mt-1 text-sm text-slate-600">
                  {bi('প্রত্যাশিত', 'Expected', language)}: <b>{formatBDT(pay.expectedAmount, language)}</b> ·{' '}
                  {bi('প্রাপ্ত/দাবিকৃত', 'Claimed', language)}: <b>{formatBDT(pay.claimedAmount, language)}</b> ·{' '}
                  <span className="text-xs text-slate-500">{pay.timestamp}</span>
                </div>
                {(pay.flagReasonBn || pay.flagReasonEn) && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-rose-800">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    {bi(pay.flagReasonBn ?? '', pay.flagReasonEn ?? '', language)}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    pay.status === 'matched'
                      ? 'bg-emerald-100 text-emerald-900'
                      : pay.status === 'cod_due'
                      ? 'bg-slate-100 text-slate-700'
                      : pay.status === 'pending_review'
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-rose-100 text-rose-900'
                  }`}
                >
                  {pay.status}
                </span>

                {pay.status !== 'matched' && (
                  <button
                    type="button"
                    onClick={() => reconcilePayment(pay.id, 'matched')}
                    className="touch-target inline-flex items-center gap-1 rounded-xl bg-emerald-800 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-4 w-4" />
                    {bi('মিল নিশ্চিত করুন', 'Confirm Match', language)}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ShippingTab: React.FC = () => {
  const { language, orders, shipments, dispatchOrderShipment, advanceShipment } = useKyron();
  const [selectedCourierByOrder, setSelectedCourierByOrder] = useState<Record<string, CourierProvider>>({});

  const readyToShip = orders.filter((o) => o.status === 'approved' || o.status === 'paid');

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-extrabold text-slate-900">
            {bi('শিপিং সমন্বয় ও ঝুঁকি স্কোরিং', 'Shipping Coordination & COD Risk Score', language)}
          </h1>
          <SimulatedBadge label={bi('সিমুলেটেড পাঠাও / স্টেডফাস্ট / রেডএক্স', 'SIMULATED Pathao / Steadfast / RedX', language)} />
        </div>
        <p className="mt-1 text-sm text-slate-600">
          {bi(
            'সহজ ভাষায় ফেক-অর্ডার ঝুঁকি স্কোর দেখায় (শুধুমাত্র পরামর্শ, কখনোই স্বয়ংক্রিয় ব্লক করে না)। সুরক্ষিত বৈশিষ্ট্য সম্পূর্ণ বর্জিত।',
            'Plain-language COD risk score (suggest-only, never auto-blocking). Excludes religion, gender, and ethnicity.',
            language
          )}
        </p>
      </div>

      {/* Fairness & Non-blocking Guardrail Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        <div>
          <p className="font-bold">
            {bi('ন্যায্যতা ও মানব নিয়ন্ত্রণ নীতি (Fairness Guardrail)', 'Fairness & Suggest-Only Policy', language)}
          </p>
          <p className="text-xs text-emerald-900">
            {bi(
              'ঝুঁকি স্কোর শুধুমাত্র পূর্ববর্তী রিটার্ন হার, ঠিকানার পূর্ণতা ও নতুন COD পরিমাণ দেখে তৈরি হয় — ধর্ম, লিঙ্গ বা জাতিগত তথ্য কখনোই ব্যবহৃত হয় না। চূড়ান্ত সিদ্ধান্ত সেলারের।',
              'Risk scoring uses only prior return count, address completeness, and order COD value — never religion, gender, or ethnicity. Seller decides whether to confirm by phone or ship.',
              language
            )}
          </p>
        </div>
      </div>

      {/* Orders Ready to Dispatch */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Truck className="h-5 w-5 text-emerald-700" />
          {bi(`কুরিয়ার বুকিংয়ের জন্য প্রস্তুত (${readyToShip.length})`, `Ready for Courier Booking (${readyToShip.length})`, language)}
        </h2>

        {readyToShip.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            {bi('কোনো অনুমোদিত অর্ডার বুকিংয়ের অপেক্ষায় নেই। ইনবক্স থেকে একটি অর্ডার অনুমোদন করুন।', 'No approved orders waiting for dispatch. Approve an order in Order Inbox first.', language)}
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {readyToShip.slice(0, 8).map((ord) => {
              const chosen = selectedCourierByOrder[ord.id] ?? ord.courier;
              return (
                <div
                  key={ord.id}
                  className="rounded-xl border border-slate-200 bg-[#FAF9F6] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-slate-900">{ord.orderNumber}</span>
                        <span className="font-semibold text-slate-800">{ord.customerName}</span>
                        <span className="rounded bg-white px-2 py-0.5 text-xs font-bold text-slate-600">
                          {ord.district} · {bi('ডেলিভারি ফি', 'Fee', language)} {formatBDT(ord.deliveryCharge, language)}
                        </span>
                        <RiskBadge score={ord.risk.score} level={ord.risk.level} />
                      </div>
                      <p className="text-xs text-slate-600">{ord.address}</p>
                      <p className="text-xs font-medium text-slate-700">
                        {bi(ord.risk.suggestionBn, ord.risk.suggestionEn, language)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={chosen}
                        onChange={(e) =>
                          setSelectedCourierByOrder((prev) => ({
                            ...prev,
                            [ord.id]: e.target.value as CourierProvider,
                          }))
                        }
                        aria-label={`Courier for ${ord.orderNumber}`}
                        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold uppercase"
                      >
                        <option value="pathao">Pathao (SIMULATED)</option>
                        <option value="steadfast">Steadfast (SIMULATED)</option>
                        <option value="redx">RedX (SIMULATED)</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => dispatchOrderShipment(ord.id, chosen)}
                        className="touch-target rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700"
                      >
                        {bi('কুরিয়ারে পাঠান', 'Book Courier', language)}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Consignment Timelines */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">
          {bi('কনসাইনমেন্ট টাইমলাইন ও ডেলিভারি ট্র্যাকিং', 'Consignment Timelines & COD Tracking', language)}
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {shipments.slice(0, 10).map((shp) => (
            <div key={shp.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-slate-900">{shp.orderNumber}</span>{' '}
                  <span className="text-sm font-semibold text-slate-700">· {shp.customerName}</span>
                  <div className="text-xs text-slate-500">
                    {shp.courier.toUpperCase()} ·{' '}
                    <span className="font-mono-code font-semibold text-emerald-800">{shp.consignmentId}</span> ·{' '}
                    {shp.district}
                  </div>
                </div>
                <RiskBadge score={shp.risk.score} level={shp.risk.level} />
              </div>

              {/* Stepper */}
              <div className="mt-3 space-y-1.5 border-l-2 border-emerald-200 pl-3">
                {shp.timeline.map((ev, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className={ev.done ? 'font-bold text-emerald-900' : 'text-slate-400'}>
                      {ev.done ? '● ' : '○ '}
                      {bi(ev.labelBn, ev.labelEn, language)}
                    </span>
                    <span className="text-[11px] text-slate-400">{ev.time}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Wallet className="h-4 w-4 text-emerald-700" />
                  {shp.codAmount > 0
                    ? `${bi('COD আদায়যোগ্য', 'COD to collect', language)}: ${formatBDT(shp.codAmount, language)}`
                    : bi('প্রিপেইড অর্ডার', 'Prepaid Parcel', language)}
                </div>

                {shp.status !== 'delivered' && shp.status !== 'returned' && (
                  <div className="flex gap-1.5">
                    {(['in_transit', 'delivered', 'returned'] as ShipmentRecord['status'][]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => advanceShipment(shp.id, st)}
                          className={`min-h-[36px] rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                            st === 'delivered'
                              ? 'bg-emerald-800 text-white'
                              : st === 'returned'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          → {st}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
