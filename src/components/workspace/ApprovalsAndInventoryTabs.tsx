import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  History,
  Package,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { bi, formatBDT } from '../../i18n/translations';
import { ApprovalItem } from '../../types/kyron';
import { ApprovalCard } from '../ui/Badges';

export const ApprovalCenterTab: React.FC = () => {
  const { language, approvals, decideApproval } = useKyron();
  const [filterType, setFilterType] = useState<'all' | ApprovalItem['type']>('all');

  const filtered = approvals.filter((a) => filterType === 'all' || a.type === filterType);
  const pendingCount = approvals.filter((a) => a.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {bi('সমন্বিত অনুমোদন কেন্দ্র (Human-in-the-Loop)', 'Unified Approval Center', language)}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              `সকল এআই প্রস্তাবিত অর্ডার, পোস্ট, রিপ্লাই ও পেমেন্ট ম্যাচ এক জায়গায়। অপেক্ষমাণ: ${pendingCount}টি।`,
              `Single queue for every pending AI action (orders, replies, posts, payment matches). Pending: ${pendingCount}.`,
              language
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'order', 'post', 'payment_match', 'reply', 'bulk_message', 'refund'] as const).map(
            (tp) => (
              <button
                key={tp}
                type="button"
                onClick={() => setFilterType(tp)}
                className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-bold ${
                  filterType === tp
                    ? 'bg-emerald-800 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {tp.replace('_', ' ').toUpperCase()}
              </button>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((item) => (
          <ApprovalCard
            key={item.id}
            title={bi(item.titleBn, item.titleEn, language)}
            agentName={item.agentName}
            understanding={bi(item.understandingBn, item.understandingEn, language)}
            reasoning={bi(item.reasoningBn, item.reasoningEn, language)}
            confidence={item.confidence}
            status={item.status}
            timestamp={item.createdAt}
            rawSnippet={item.payloadSummary}
            onApprove={() => decideApproval(item.id, 'approved')}
            onEdit={() => decideApproval(item.id, 'edited_approved')}
            onReject={() => decideApproval(item.id, 'rejected')}
          />
        ))}
      </div>
    </div>
  );
};

export const InventoryTab: React.FC = () => {
  const { language, products, adjustStock, addProduct } = useKyron();
  const [search, setSearch] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newNameBn, setNewNameBn] = useState('');
  const [newNameEn, setNewNameEn] = useState('');
  const [newCategory, setNewCategory] = useState('Apparel');
  const [newRetail, setNewRetail] = useState(1200);
  const [newWholesale, setNewWholesale] = useState(900);
  const [newCost, setNewCost] = useState(700);
  const [newStock, setNewStock] = useState(15);
  const [newVariant, setNewVariant] = useState('Standard / Free Size');

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const matchesQ =
      !q ||
      p.nameEn.toLowerCase().includes(q) ||
      p.nameBn.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    const isLow = p.variants.some((v) => v.stock - v.reserved <= p.reorderLevel);
    return matchesQ && (!onlyLowStock || isLow);
  });

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNameEn.trim()) return;
    addProduct({
      nameBn: newNameBn.trim() || newNameEn.trim(),
      nameEn: newNameEn.trim(),
      category: newCategory,
      keywords: newNameEn.toLowerCase().split(/\s+/),
      costPrice: newCost,
      retailPrice: newRetail,
      wholesalePrice: newWholesale,
      reorderLevel: 5,
      imageEmoji: '📦',
      variants: [
        {
          id: `v-new-${Date.now()}`,
          label: newVariant,
          sku: `KY-${Date.now().toString().slice(-4)}`,
          stock: newStock,
          reserved: 0,
        },
      ],
    });
    setNewNameBn('');
    setNewNameEn('');
    setShowAddForm(false);
  };

  const recentHistory = products
    .flatMap((p) =>
      p.stockHistory.map((h) => ({
        ...h,
        productName: bi(p.nameBn, p.nameEn, language),
      }))
    )
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {bi('ইনভেন্টরি ও ওভারসেল সুরক্ষা', 'Inventory & Oversell Protection', language)}
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              {products.length} {bi('পণ্য', 'Products', language)}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {bi(
              'অর্ডার অনুমোদনের সাথে সাথেই স্টক রিজার্ভ হয়, ফলে লাইভ বা ইনবক্সে ডাবল-সেলিং বন্ধ থাকে।',
              'Stock reserves automatically on approval to prevent double-selling across chat & live streams.',
              language
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="touch-target inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
        >
          <Plus className="h-4 w-4" />
          {bi('নতুন পণ্য যোগ করুন', 'Add Product', language)}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddProduct}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm sm:grid-cols-3"
        >
          <input
            type="text"
            required
            value={newNameBn}
            onChange={(e) => setNewNameBn(e.target.value)}
            placeholder={bi('পণ্যের বাংলা নাম', 'Product Name (Bangla)', language)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={newNameEn}
            onChange={(e) => setNewNameEn(e.target.value)}
            placeholder="Product Name (English)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={newVariant}
            onChange={(e) => setNewVariant(e.target.value)}
            placeholder="Variant (e.g. L / Red)"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={newRetail}
            onChange={(e) => setNewRetail(Number(e.target.value))}
            placeholder="Retail Price ৳"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={newWholesale}
            onChange={(e) => setNewWholesale(Number(e.target.value))}
            placeholder="Wholesale Price ৳"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              value={newStock}
              onChange={(e) => setNewStock(Number(e.target.value))}
              placeholder="Stock"
              className="w-24 rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="flex-1 rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white"
            >
              {bi('সংরক্ষণ', 'Save', language)}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={bi('পণ্য বা ক্যাটাগরি খুঁজুন...', 'Search catalog or category...', language)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyLowStock((v) => !v)}
          className={`touch-target inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-bold ${
            onlyLowStock
              ? 'border-amber-500 bg-amber-100 text-amber-950'
              : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          {bi('শুধু লো-স্টক', 'Low Stock Only', language)}
        </button>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-2xl">
                    {product.imageEmoji}
                  </span>
                  <div>
                    <h2 className="font-bold text-slate-900">
                      {bi(product.nameBn, product.nameEn, language)}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {product.category} · {bi('খুচরা', 'Retail', language)}:{' '}
                      <span className="font-bold text-emerald-800">
                        {formatBDT(product.retailPrice, language)}
                      </span>{' '}
                      · {bi('পাইকারি', 'Wholesale', language)}: {formatBDT(product.wholesalePrice, language)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {product.variants.map((v) => {
                  const available = v.stock - v.reserved;
                  const low = available <= product.reorderLevel;
                  return (
                    <div
                      key={v.id}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                        low ? 'border-amber-300 bg-amber-50/70' : 'border-slate-100 bg-[#FAF9F6]'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-slate-800">
                          {v.label} <span className="font-mono-code text-[11px] text-slate-500">({v.sku})</span>
                        </div>
                        <div className="mt-0.5 text-slate-600">
                          {bi('মোট', 'Total', language)}: <b>{v.stock}</b> · {bi('রিজার্ভ', 'Reserved', language)}:{' '}
                          <b className="text-orange-700">{v.reserved}</b> ·{' '}
                          <span className={`font-bold ${low ? 'text-rose-700' : 'text-emerald-800'}`}>
                            {bi('বাকি', 'Avail', language)}: {available}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => adjustStock(product.id, v.id, +5, 'Manual quick restock (+5)')}
                          aria-label={`Restock ${v.label} +5`}
                          className="min-h-[38px] rounded-lg bg-emerald-800 px-2.5 py-1 font-bold text-white hover:bg-emerald-700"
                        >
                          +5
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustStock(product.id, v.id, -1, 'Manual stock count adjustment')}
                          aria-label={`Adjust ${v.label} -1`}
                          className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-50"
                        >
                          -1
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stock History */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <History className="h-5 w-5 text-emerald-700" />
          {bi('সাম্প্রতিক স্টক পরিবর্তনের ইতিহাস', 'Recent Stock Movement History', language)}
        </h2>
        <div className="mt-3 space-y-2">
          {recentHistory.map((h) => (
            <div
              key={h.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2 text-sm"
            >
              <div>
                <span className="font-bold text-slate-900">{h.productName}</span>{' '}
                <span className="text-xs text-slate-500">({h.variantLabel})</span>
                <p className="text-xs text-slate-600">{h.reason}</p>
              </div>
              <div className="text-right">
                <span
                  className={`font-bold ${h.delta >= 0 ? 'text-emerald-700' : 'text-orange-700'}`}
                >
                  {h.delta >= 0 ? `+${h.delta}` : h.delta}
                </span>
                <div className="text-[11px] text-slate-500">
                  {h.actor} · {h.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
