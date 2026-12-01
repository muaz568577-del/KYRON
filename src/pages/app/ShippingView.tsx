import React, { useState } from 'react';
import { Truck, ShieldAlert, CheckCircle } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { CourierName } from '../../types/kyron';

export const ShippingView: React.FC = () => {
  const { t, orders, dispatchOrder, deliverOrder } = useKyron();
  const [courierChoice, setCourierChoice] = useState<Record<string, CourierName>>({});

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Truck className="h-6 w-6 text-[#0E5A3B]" />
            {t('শিপিং ও ফেক-অর্ডার রিস্ক স্কোর', 'Shipping Coordination & Risk Score')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'Pathao / Steadfast / RedX (SIMULATED) • রিস্ক স্কোর শুধু পরামর্শ দেয়, কখনো ক্রেতা অটো-ব্লক করে না।',
              'Pathao / Steadfast / RedX (SIMULATED) • Risk score is suggest-only and never auto-blocks.'
            )}
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          SIMULATED COURIER ADAPTERS
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {orders.slice(0, 14).map((o) => {
          const selectedCourier = courierChoice[o.id] || (o.district === 'Dhaka' ? 'Pathao' : 'Steadfast');
          const riskColor =
            o.risk.level === 'high'
              ? 'bg-rose-100 text-rose-900 border-rose-300'
              : o.risk.level === 'medium'
              ? 'bg-amber-100 text-amber-900 border-amber-300'
              : 'bg-emerald-100 text-emerald-900 border-emerald-300';

          return (
            <div key={o.id} className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-[#0E5A3B]">{o.id}</span> •{' '}
                  <span className="font-bold">{o.customerName}</span>
                  <p className="text-xs text-[#52635A]">
                    {o.address} • {o.district} ({t('চার্জ', 'Delivery')}: ৳{o.deliveryCharge})
                  </p>
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${riskColor}`}>
                  {t(`ঝুঁকি ${o.risk.score}/100`, `Risk ${o.risk.score}/100`)}
                </span>
              </div>

              <div className="mt-2 rounded-xl bg-[#FAF8F5] p-2.5 text-xs text-[#17231C]">
                <span className="inline-flex items-center gap-1 font-bold text-[#D96B27]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {t('শুধু পরামর্শ (Suggest-Only):', 'Suggest-Only:')}
                </span>{' '}
                {t(o.risk.explanationBn, o.risk.explanationEn)}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold">
                  ৳{o.totalAmount.toLocaleString()} ({o.paymentMethod}) •{' '}
                  <span className="uppercase text-[#0E5A3B]">{o.status}</span>
                </span>

                {o.status === 'approved' || o.status === 'paid' || o.status === 'pending_approval' ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedCourier}
                      onChange={(e) =>
                        setCourierChoice((prev) => ({
                          ...prev,
                          [o.id]: e.target.value as CourierName,
                        }))
                      }
                      className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold"
                      aria-label={`Select courier for ${o.id}`}
                    >
                      <option value="Pathao">Pathao (SIMULATED)</option>
                      <option value="Steadfast">Steadfast (SIMULATED)</option>
                      <option value="RedX">RedX (SIMULATED)</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => dispatchOrder(o.id, selectedCourier)}
                      className="rounded-xl bg-[#0E5A3B] px-3 py-2 text-xs font-bold text-white hover:bg-[#09422B]"
                    >
                      {t('কুরিয়ারে দিন', 'Dispatch')}
                    </button>
                  </div>
                ) : o.status === 'shipped' ? (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#52635A]">
                      {o.courier} • {o.consignmentId}
                    </span>
                    <button
                      type="button"
                      onClick={() => deliverOrder(o.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#D96B27] px-3 py-2 text-xs font-bold text-white"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      {t('ডেলিভার্ড করুন', 'Mark Delivered')}
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-semibold text-[#52635A]">
                    {o.courier ? `${o.courier} (${o.consignmentId})` : o.status}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
