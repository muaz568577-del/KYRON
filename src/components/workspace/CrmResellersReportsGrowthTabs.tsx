import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Download,
  FlaskConical,
  Search,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { bi, formatBDT, maskAddress, maskPhone } from '../../i18n/translations';
import { SimulatedBadge } from '../ui/Badges';

export const CrmTab: React.FC = () => {
  const { language, persona, customers, toggleCustomerTag, deleteCustomerRecord } = useKyron();
  const [search, setSearch] = useState('');

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.district.toLowerCase().includes(q) ||
      c.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const handleExportCustomer = (c: typeof customers[number]) => {
    const blob = new Blob([JSON.stringify(c, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${c.id}-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {bi('গ্রাহক সিআরএম ও গোপনীয়তা নিয়ন্ত্রণ', 'Customer CRM & Privacy Controls', language)}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              `মোট ${customers.length} জন গ্রাহক। সেলার ছাড়া অন্য ভূমিকায় ফোন ও ঠিকানা স্বয়ংক্রিয়ভাবে মাস্ক থাকে।`,
              `${customers.length} seeded customers. Phone and street address are automatically masked when active persona is Reseller or Admin.`,
              language
            )}
          </p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={bi('গ্রাহকের নাম, জেলা বা ট্যাগ (VIP/Risky) খুঁজুন...', 'Search name, district, or tag (VIP/Risky)...', language)}
          className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((cust) => (
          <div key={cust.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-bold text-slate-900">{cust.name}</h2>
                <p className="text-xs text-slate-500">
                  {maskPhone(cust.phone, persona)} · {cust.district} · {cust.language.toUpperCase()}
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {cust.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      tag === 'VIP'
                        ? 'bg-emerald-100 text-emerald-900'
                        : tag === 'Risky'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <p className="mt-2 text-xs text-slate-600">
              {maskAddress(cust.address, cust.district, persona)}
            </p>
            <p className="mt-1 text-xs text-slate-500">{cust.notes}</p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
              <div>
                {bi('অর্ডার:', 'Orders:', language)} <b>{cust.orderCount}</b> ·{' '}
                {bi('মোট খরচ:', 'Spent:', language)} <b>{formatBDT(cust.totalSpent, language)}</b> ·{' '}
                <span className={cust.consentGranted ? 'text-emerald-700 font-semibold' : 'text-rose-700 font-semibold'}>
                  {cust.consentGranted ? bi('সম্মতি আছে', 'Opted-in', language) : bi('সম্মতি নেই', 'Opted-out', language)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleCustomerTag(cust.id, 'VIP')}
                  className="min-h-[34px] rounded-lg border border-slate-200 px-2 py-1 font-semibold hover:bg-slate-50"
                >
                  {cust.tags.includes('VIP') ? '-VIP' : '+VIP'}
                </button>
                <button
                  type="button"
                  onClick={() => handleExportCustomer(cust)}
                  aria-label={`Export ${cust.name}`}
                  className="min-h-[34px] rounded-lg border border-slate-200 px-2 py-1 text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCustomerRecord(cust.id)}
                  aria-label={`Delete ${cust.name}`}
                  className="min-h-[34px] rounded-lg border border-rose-200 px-2 py-1 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ResellersTab: React.FC = () => {
  const { language, persona, resellers, products, approveResellerPayout, onboardReseller } = useKyron();
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('Dhaka');

  const sortedLeaderboard = [...resellers].sort((a, b) => b.totalSales - a.totalSales);

  const handleOnboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !shopName.trim()) return;
    onboardReseller(name.trim(), shopName.trim(), phone.trim() || '01700000000', district);
    setName('');
    setShopName('');
    setPhone('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('রিসেলার নেটওয়ার্ক ও কমিশন পোর্টাল', 'Reseller Management & Portal', language)}
            </h1>
            <SimulatedBadge label={bi('সিমুলেটেড পে-আউট', 'SIMULATED Payouts', language)} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              `${resellers.length} জন রিসেলার, হোলসেল মূল্য তালিকা ও ৫%/৮%/১২% কমিশন টিয়ার।`,
              `${resellers.length} seeded resellers across 5%, 8%, and 12% commission tiers with wholesale catalog.`,
              language
            )}
          </p>
        </div>
        {persona === 'reseller' && (
          <span className="rounded-xl bg-emerald-800 px-3 py-1.5 text-xs font-bold text-white">
            {bi('রিসেলার পোর্টাল মোড সক্রিয়', 'Reseller Portal View Active', language)}
          </span>
        )}
      </div>

      {/* Tiers Overview */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { tier: '5% Bronze', ruleBn: '১–১০ সফল অর্ডার', ruleEn: '1–10 delivered orders' },
          { tier: '8% Silver', ruleBn: '১১–২৫ সফল অর্ডার', ruleEn: '11–25 delivered orders' },
          { tier: '12% Gold', ruleBn: '২৬+ সফল অর্ডার', ruleEn: '26+ delivered orders' },
        ].map((t) => (
          <div key={t.tier} className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 font-extrabold text-emerald-900">
              <Award className="h-5 w-5 text-orange-600" />
              {t.tier}
            </div>
            <p className="mt-1 text-xs text-slate-600">{bi(t.ruleBn, t.ruleEn, language)}</p>
          </div>
        ))}
      </div>

      {/* Leaderboard & Payouts */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Users className="h-5 w-5 text-emerald-700" />
          {bi('রিসেলার লিডারবোর্ড ও লেজার', 'Reseller Leaderboard & Ledger', language)}
        </h2>
        <div className="mt-4 space-y-3">
          {sortedLeaderboard.map((res, idx) => (
            <div
              key={res.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#FAF9F6] p-3.5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span className="font-bold text-slate-900">{res.name}</span>
                  <span className="text-xs font-semibold text-slate-600">({res.shopName})</span>
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-900">
                    {res.tier}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {res.district} · {res.totalOrders} {bi('অর্ডার', 'orders', language)} ·{' '}
                  {bi('বিক্রি', 'Sales', language)}: <b>{formatBDT(res.totalSales, language)}</b> ·{' '}
                  {bi('মোট কমিশন', 'Earned', language)}: <b>{formatBDT(res.earnedCommission, language)}</b>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-right text-xs">
                  <span className="text-slate-500">{bi('বাকি পে-আউট', 'Pending', language)}</span>
                  <div className="font-extrabold text-emerald-800">{formatBDT(res.pendingPayout, language)}</div>
                </div>
                {res.pendingPayout > 0 && (
                  <button
                    type="button"
                    onClick={() => approveResellerPayout(res.id)}
                    className="touch-target rounded-xl bg-emerald-800 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    {bi('পে-আউট দিন', 'Pay (SIM)', language)}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Wholesale Catalog + Onboarding */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <h3 className="text-base font-bold text-slate-900">
            {bi('হোলসেল রিসেলার ক্যাটালগ', 'Wholesale Reseller Catalog', language)}
          </h3>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
            {products.slice(0, 12).map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-[#FAF9F6] px-3 py-2 text-sm">
                <span className="font-semibold text-slate-800">{bi(p.nameBn, p.nameEn, language)}</span>
                <div className="text-xs">
                  <span className="text-slate-500 line-through mr-2">{formatBDT(p.retailPrice, language)}</span>
                  <span className="font-extrabold text-emerald-800">{formatBDT(p.wholesalePrice, language)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleOnboard}
          className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm lg:col-span-5"
        >
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <UserPlus className="h-5 w-5 text-emerald-700" />
            {bi('নতুন রিসেলার অনবোর্ড করুন', 'Onboard New Reseller', language)}
          </h3>
          <div className="mt-3 space-y-2.5 text-sm">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={bi('রিসেলারের নাম', 'Reseller Name', language)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              required
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              placeholder={bi('পেইজ/শপের নাম', 'Page / Shop Name', language)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="District"
              className="w-full rounded-xl border border-slate-300 px-3 py-2"
            />
            <button
              type="submit"
              className="touch-target w-full rounded-xl bg-orange-600 px-4 py-2 font-bold text-white hover:bg-orange-700"
            >
              {bi('রিসেলার যুক্ত করুন', 'Add Reseller (5% Tier)', language)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const ReportsTab: React.FC = () => {
  const { language, orders, products } = useKyron();

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);
  const deliveredOrders = orders.filter((o) => o.status === 'delivered');
  const returnedOrders = orders.filter((o) => o.status === 'returned');
  const returnRate = orders.length ? Math.round((returnedOrders.length / orders.length) * 100) : 0;

  // Estimate profit from catalog costPrice
  const estimatedCost = orders.reduce((sum, o) => {
    const itemCost = o.items.reduce((acc, it) => {
      const prod = products.find((p) => p.id === it.productId);
      return acc + (prod?.costPrice ?? Math.round(it.unitPrice * 0.6)) * it.quantity;
    }, 0);
    return sum + itemCost + o.deliveryCharge;
  }, 0);
  const profitEstimate = totalRevenue - estimatedCost;

  // District breakdown
  const districtTotals: Record<string, number> = {};
  for (const o of orders) {
    districtTotals[o.district] = (districtTotals[o.district] ?? 0) + 1;
  }
  const topDistricts = Object.entries(districtTotals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  // Top products
  const productCounts: Record<string, { name: string; count: number; rev: number }> = {};
  for (const o of orders) {
    for (const it of o.items) {
      const key = it.productId;
      if (!productCounts[key]) {
        productCounts[key] = {
          name: bi(it.productNameBn, it.productNameEn, language),
          count: 0,
          rev: 0,
        };
      }
      productCounts[key].count += it.quantity;
      productCounts[key].rev += it.unitPrice * it.quantity;
    }
  }
  const topProducts = Object.values(productCounts).sort((a, b) => b.rev - a.rev).slice(0, 5);

  const exportCsv = () => {
    const headers = ['OrderNumber', 'Date', 'Customer', 'District', 'TotalBDT', 'PaymentMethod', 'Status'];
    const rows = orders.map((o) =>
      [o.orderNumber, o.createdAt, `"${o.customerName}"`, o.district, o.total, o.paymentMethod, o.status].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kyron-orders-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {bi('বিক্রি, লাভ ও জেলা ভিত্তিক রিপোর্ট', 'Sales, Profit & District Reports', language)}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              `মোট ${orders.length}টি অর্ডার বিশ্লেষণ ও CSV ডাউনলোড সুবিধা।`,
              `Analytics across ${orders.length} orders with instant CSV export.`,
              language
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="touch-target inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
        >
          <Download className="h-4 w-4" />
          {bi('CSV ডাউনলোড করুন', 'Export CSV', language)}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">{bi('মোট বিক্রি', 'Gross Sales', language)}</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">{formatBDT(totalRevenue, language)}</div>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">{bi('আনুমানিক লাভ', 'Estimated Profit', language)}</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-800">{formatBDT(profitEstimate, language)}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">{bi('সফল ডেলিভারি', 'Delivered Orders', language)}</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">{deliveredOrders.length}</div>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">{bi('রিটার্ন হার', 'Return Rate', language)}</div>
          <div className="mt-1 text-2xl font-extrabold text-rose-700">{returnRate}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <BarChart3 className="h-5 w-5 text-emerald-700" />
            {bi('জেলা অনুযায়ী অর্ডার বণ্টন', 'District Breakdown', language)}
          </h2>
          <div className="mt-4 space-y-3">
            {topDistricts.map(([dist, cnt]) => {
              const pct = Math.round((cnt / orders.length) * 100);
              return (
                <div key={dist}>
                  <div className="flex justify-between text-xs font-bold">
                    <span>{dist}</span>
                    <span>
                      {cnt} ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full rounded-full bg-slate-100">
                    <div
                      className="h-2.5 rounded-full bg-emerald-700"
                      style={{ width: `${Math.max(8, pct * 2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            {bi('শীর্ষ বিক্রিত পণ্য', 'Top Performing Products', language)}
          </h2>
          <div className="mt-4 space-y-2.5">
            {topProducts.map((tp, idx) => (
              <div key={idx} className="flex items-center justify-between rounded-xl bg-[#FAF9F6] px-3.5 py-2.5 text-sm">
                <div>
                  <span className="font-bold text-slate-900">{tp.name}</span>
                  <span className="ml-2 text-xs text-slate-500">× {tp.count}</span>
                </div>
                <span className="font-extrabold text-emerald-800">{formatBDT(tp.rev, language)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const GrowthCoachTab: React.FC = () => {
  const { language, growthInsights, abIdeas, addAbIdea } = useKyron();
  const [abTitle, setAbTitle] = useState('');
  const [varA, setVarA] = useState('');
  const [varB, setVarB] = useState('');

  const handleAddAb = (e: React.FormEvent) => {
    e.preventDefault();
    if (!abTitle.trim()) return;
    addAbIdea(abTitle, abTitle, varA || 'Variant A', varB || 'Variant B');
    setAbTitle('');
    setVarA('');
    setVarB('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('গ্রোথ কোচ ও উৎসব ক্যালেন্ডার', 'Growth Coach & BD Seasonal Calendar', language)}
            </h1>
            <SimulatedBadge label={bi('সিমুলেটেড নমুনা বেঞ্চমার্ক', 'SIMULATED SAMPLE DATA', language)} />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              'কোনো ভুয়া এনগেজমেন্ট বা অটো-পোস্টিং নেই। প্রতিটি পরামর্শে ৩-ধাপের পরিকল্পনা ও স্পষ্ট সিমুলেটেড লেবেল আছে।',
              'No auto-posting, no fake engagement, no invented metrics. Every insight carries a 3-step plan and simulated sample label.',
              language
            )}
          </p>
        </div>
      </div>

      {/* BD Occasion Calendar */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          {bi('বাংলাদেশি উৎসব ও ট্রেন্ড ক্যালেন্ডার (নমুনা ডেটা)', 'Bangladeshi Occasion & Trend Calendar (Simulated Sample)', language)}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { nameBn: 'শীতকালীন মেলা ও ওয়েডিং', nameEn: 'Winter & Wedding Season', timing: 'Dec – Jan', focusBn: 'চাদর, জামদানি, ঘি-মধু গিফট বক্স', focusEn: 'Shawls, Jamdani, Ghee-Honey boxes' },
            { nameBn: 'পহেলা ফাল্গুন ও ভালোবাসা দিবস', nameEn: 'Pohela Falgun & Feb 14', timing: 'Feb 13–14', focusBn: 'হলুদ তাঁতের শাড়ি ও পোড়ামাটির গহনা', focusEn: 'Mustard cotton sarees & terracotta jewelry' },
            { nameBn: 'ঈদুল ফিতর ক্যাম্পেইন', nameEn: 'Eid-ul-Fitr Peak', timing: '20 days pre-Eid', focusBn: 'চিকনকারি সালোয়ার, পাঞ্জাবি, কিডস সেট', focusEn: 'Chikankari, Panjabis, Kids sets' },
            { nameBn: 'পহেলা বৈশাখ', nameEn: 'Pohela Boishakh', timing: 'Apr 1–14', focusBn: 'লাল-সাদা শাড়ি, মসলিন ওড়না, মাটির কাপ', focusEn: 'Red-white sarees, muslin, clay cups' },
          ].map((ev) => (
            <div key={ev.nameEn} className="rounded-xl border border-slate-100 bg-[#FAF9F6] p-3.5">
              <div className="text-xs font-bold text-orange-700">{ev.timing}</div>
              <div className="mt-0.5 font-bold text-slate-900">{bi(ev.nameBn, ev.nameEn, language)}</div>
              <p className="mt-1 text-xs text-slate-600">{bi(ev.focusBn, ev.focusEn, language)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3-Step Improvement Plans */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {growthInsights.map((ins) => (
          <div key={ins.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                <Sparkles className="h-3 w-3" />
                {bi('নমুনা বিশ্লেষণ', 'Simulated Sample', language)}
              </span>
            </div>
            <h3 className="mt-2 font-bold text-slate-900">{bi(ins.titleBn, ins.titleEn, language)}</h3>
            <p className="mt-1 text-xs text-slate-600">{bi(ins.diagnosisBn, ins.diagnosisEn, language)}</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-4 text-xs text-slate-800">
              {(language === 'bn' ? ins.stepsBn : ins.stepsEn).map((st, idx) => (
                <li key={idx}>{st}</li>
              ))}
            </ol>
            <div className="mt-3 rounded-xl bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-900">
              {bi(ins.impactNoteBn, ins.impactNoteEn, language)}
            </div>
          </div>
        ))}
      </div>

      {/* A/B Idea Tracker */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <FlaskConical className="h-5 w-5 text-emerald-700" />
          {bi('A/B পরীক্ষা ও আইডিয়া ট্র্যাকার', 'A/B Test Idea Tracker', language)}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {abIdeas.map((ab) => (
            <div key={ab.id} className="rounded-xl border border-slate-100 bg-[#FAF9F6] p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{bi(ab.titleBn, ab.titleEn, language)}</span>
                <span className="rounded-full bg-white px-2 py-0.5 font-bold uppercase text-emerald-800">
                  {ab.status}
                </span>
              </div>
              <p className="mt-1.5 text-slate-600">A: {ab.variantA}</p>
              <p className="text-slate-600">B: {ab.variantB}</p>
              {ab.winner && (
                <p className="mt-1 font-bold text-emerald-700">
                  {bi('বিজয়ী:', 'Winner:', language)} Variant {ab.winner}
                </p>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAb} className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-4">
          <input
            type="text"
            value={abTitle}
            onChange={(e) => setAbTitle(e.target.value)}
            placeholder={bi('নতুন A/B টেস্ট নাম', 'New A/B test title', language)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={varA}
            onChange={(e) => setVarA(e.target.value)}
            placeholder="Variant A"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={varB}
            onChange={(e) => setVarB(e.target.value)}
            placeholder="Variant B"
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="min-h-[40px] rounded-xl bg-emerald-800 px-3 py-2 text-xs font-bold text-white"
          >
            {bi('আইডিয়া যোগ করুন', 'Add A/B Idea', language)}
          </button>
        </form>
      </div>
    </div>
  );
};
