import React, { useState } from 'react';
import { Award, BarChart3, Download, Lightbulb } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';

export const ResellersView: React.FC = () => {
  const { t, resellers, payoutReseller, products } = useKyron();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Award className="h-6 w-6 text-[#0E5A3B]" />
            {t('রিসেলার ম্যানেজমেন্ট ও পোর্টাল (৮ জন)', 'Reseller Management & Portal (8 Resellers)')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'পাইকারি ক্যাটালগ, ৫%/৮%/১২% কমিশন লেভেল, লিডারবোর্ড ও সিমুলেটেড পেআউট।',
              'Wholesale catalog, 5/8/12% commission tiers, leaderboard & SIMULATED payouts.'
            )}
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          SIMULATED PAYOUTS
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {resellers.map((r, i) => (
          <div key={r.id} className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-[#D96B27]">#{i + 1} • {r.tier}</span>
                <h2 className="text-lg font-bold text-[#17231C]">{r.shopName}</h2>
                <p className="text-xs text-[#52635A]">{r.name} • {r.district} ({r.phone})</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#52635A]">{t('মোট বিক্রি', 'Total Sales')}</p>
                <p className="text-base font-extrabold text-[#0E5A3B]">৳{r.totalSales.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs">
              <span>{t(`অর্ডার: ${r.ordersCount}`, `Orders: ${r.ordersCount}`)}</span>
              <span>{t(`মোট কমিশন: ৳${r.commissionEarned.toLocaleString()}`, `Commission: ৳${r.commissionEarned.toLocaleString()}`)}</span>
              <span className="font-bold text-[#D96B27]">
                {t(`বকেয়া: ৳${r.pendingPayout.toLocaleString()}`, `Pending: ৳${r.pendingPayout.toLocaleString()}`)}
              </span>
            </div>
            {r.pendingPayout > 0 && (
              <button
                type="button"
                onClick={() => payoutReseller(r.id)}
                className="mt-3 rounded-xl bg-[#0E5A3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#09422B]"
              >
                {t('পেআউট অনুমোদন (Simulated)', 'Approve Payout (Simulated)')}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm">
        <h2 className="text-base font-bold text-[#17231C]">
          {t('পাইকারি ক্যাটালগ প্রিভিউ', 'Wholesale Catalog Preview')}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {products.slice(0, 6).map((p) => (
            <div key={p.id} className="rounded-xl bg-[#FAF8F5] p-3 text-xs">
              <p className="font-bold text-[#17231C]">{t(p.nameBn, p.nameEn)}</p>
              <p className="text-[#0E5A3B]">
                {t('পাইকারি:', 'Wholesale:')} ৳{p.wholesalePrice} ({t('খুচরা', 'Retail')} ৳{p.price})
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ReportsView: React.FC = () => {
  const { t, orders } = useKyron();

  const totalRevenue = orders.filter((o) => o.status !== 'rejected').reduce((s, o) => s + o.totalAmount, 0);
  const returnedCount = orders.filter((o) => o.status === 'returned').length;
  const returnRate = ((returnedCount / Math.max(1, orders.length)) * 100).toFixed(1);

  const districtMap: Record<string, number> = {};
  orders.forEach((o) => {
    districtMap[o.district] = (districtMap[o.district] || 0) + 1;
  });

  const exportCsv = () => {
    const header = 'OrderID,Customer,District,PaymentMethod,TotalAmount,Status\n';
    const rows = orders
      .map((o) => `${o.id},"${o.customerName}",${o.district},${o.paymentMethod},${o.totalAmount},${o.status}`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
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
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
          <BarChart3 className="h-6 w-6 text-[#0E5A3B]" />
          {t('রিপোর্ট ও অ্যানালিটিক্স', 'Reports & Analytics')}
        </h1>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white"
        >
          <Download className="h-4 w-4" />
          {t('CSV ডাউনলোড', 'Export CSV')}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
          <p className="text-xs text-[#52635A]">{t('মোট বিক্রি (৬০ অর্ডার)', 'Total Sales (60 Orders)')}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#0E5A3B]">৳{totalRevenue.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
          <p className="text-xs text-[#52635A]">{t('আনুমানিক মুনাফা (~২৪%)', 'Estimated Profit (~24%)')}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#17231C]">
            ৳{Math.round(totalRevenue * 0.24).toLocaleString()}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2DDD5] bg-white p-4">
          <p className="text-xs text-[#52635A]">{t('রিটার্ন রেট', 'Return Rate')}</p>
          <p className="mt-1 text-2xl font-extrabold text-[#D96B27]">{returnRate}%</p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-[#17231C]">
          {t('জেলা-ভিত্তিক অর্ডার সংখ্যা', 'Orders by District')}
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(districtMap).map(([dist, count]) => (
            <div key={dist} className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2 text-sm">
              <span className="font-semibold">{dist}</span>
              <span className="font-extrabold text-[#0E5A3B]">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const GrowthCoachView: React.FC = () => {
  const { t } = useKyron();
  const [abIdeas, setAbIdeas] = useState([
    { id: 'AB-1', title: 'Bangla-first caption vs Banglish caption', status: 'Testing (Sample)' },
    { id: 'AB-2', title: 'Price in first line vs "Inbox for price"', status: 'Winner: Price in first line' },
  ]);
  const [newIdea, setNewIdea] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Lightbulb className="h-6 w-6 text-[#D96B27]" />
            {t('গ্রোথ কোচ (Growth Coach)', 'Growth Coach')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'কোনো অটো-পোস্টিং বা ভুয়া এনগেজমেন্ট নেই — শুধু বাস্তবসম্মত ৩-ধাপের উন্নয়ন পরিকল্পনা।',
              'No auto-posting, no fake engagement, no invented statistics — transparent 3-step plans.'
            )}
          </p>
        </div>
        <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
          SIMULATED SAMPLE DATA
        </span>
      </div>

      {/* 3-Step Plan */}
      <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-[#0E5A3B]">
          {t('পোস্ট পারফরম্যান্স ও ৩-ধাপের পরিকল্পনা', 'Post Diagnosis & 3-Step Improvement Plan')}
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[#17231C]">
          <li>
            {t(
              'প্রথম ২ লাইনেই পণ্যের দাম (৳) ও ডেলিভারি চার্জ স্পষ্ট লিখুন — ইনবক্সের চাপ কমবে।',
              'Put price (৳) and delivery charge in the first 2 lines to reduce repetitive price DMs.'
            )}
          </li>
          <li>
            {t(
              'সন্ধ্যা ৭:০০–৯:০০ টার মধ্যে লাইভ বা কাতান/জামদানি পোস্ট দিন।',
              'Schedule wedding/festive saree posts between 7:00–9:00 PM BST.'
            )}
          </li>
          <li>
            {t(
              'কমেন্টে অর্ডার কীওয়ার্ড ("Jamdani 1ta") উল্লেখ করুন যাতে লাইভ সেলিং মোড সহজে ধরে।',
              'Add a clear comment keyword CTA so Live Selling Mode captures orders accurately.'
            )}
          </li>
        </ol>
        <p className="mt-3 rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs text-[#52635A]">
          {t(
            'আনুমানিক প্রভাব (নোট): স্পষ্ট মূল্য দিলে ইনবক্স কনভার্সন সাধারণত বাড়ে (সিমুলেটেড অনুমান)।',
            'Estimated-impact note: Transparent pricing typically reduces drop-off (simulated guidance).'
          )}
        </p>
      </div>

      {/* BD Occasion Calendar */}
      <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-[#17231C]">
          {t('বাংলাদেশি উৎসব ও ট্রেন্ড ক্যালেন্ডার (Sample Data)', 'Bangladesh Occasion Calendar (Simulated Sample)')}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            ['ডিসেম্বর — বিয়ের মৌসুম ও শীত', 'Dec — Wedding & Winter Shawls', 'Jamdani, Katan, Shawl, Honey'],
            ['ফেব্রুয়ারি — পহেলা ফাল্গুন ও একুশে', 'Feb — Pohela Falgun & Ekushey', 'Yellow/Basanti Saree, White-Black Panjabi'],
            ['মার্চ/এপ্রিল — ঈদ-উল-ফিতর', 'Mar/Apr — Eid-ul-Fitr', 'Three-Piece, Panjabi, Gift Combo'],
          ].map(([bn, en, focus]) => (
            <div key={en} className="rounded-xl bg-[#FAF8F5] p-3 text-sm">
              <p className="font-bold text-[#0E5A3B]">{t(bn, en)}</p>
              <p className="mt-1 text-xs text-[#52635A]">{focus}</p>
            </div>
          ))}
        </div>
      </div>

      {/* A/B Idea Tracker */}
      <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-[#17231C]">
          {t('A/B আইডিয়া ট্র্যাকার', 'A/B Idea Tracker')}
        </h2>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={newIdea}
            onChange={(e) => setNewIdea(e.target.value)}
            placeholder={t('নতুন টেস্ট আইডিয়া লিখুন...', 'Add A/B test idea...')}
            className="flex-1 rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              if (!newIdea.trim()) return;
              setAbIdeas((prev) => [{ id: `AB-${Date.now()}`, title: newIdea, status: 'Planned' }, ...prev]);
              setNewIdea('');
            }}
            className="rounded-xl bg-[#0E5A3B] px-4 py-2 text-sm font-bold text-white"
          >
            {t('যোগ করুন', 'Add')}
          </button>
        </div>
        <ul className="mt-3 space-y-2 text-sm">
          {abIdeas.map((a) => (
            <li key={a.id} className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2">
              <span>{a.title}</span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#0E5A3B]">
                {a.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
