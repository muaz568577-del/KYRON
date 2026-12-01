import React, { useState } from 'react';
import { AlertTriangle, Package, Plus, Minus } from 'lucide-react';
import { useKyron } from '../../context/KyronContext';

export const InventoryView: React.FC = () => {
  const { t, products, adjustStock } = useKyron();
  const [search, setSearch] = useState('');

  const filtered = products.filter(
    (p) =>
      p.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      p.nameBn.includes(search) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Package className="h-6 w-6 text-[#0E5A3B]" />
            {t('ইনভেন্টরি ও স্টক সুরক্ষা (২৫টি পণ্য)', 'Inventory & Oversell Protection (25 Products)')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'অর্ডার অনুমোদনের সাথে সাথে স্টক রিজার্ভ হয়; স্টক ০ হলে ওভারসেল ব্লক হয়।',
              'Stock auto-reserves on order approval; oversell protection blocks 0-stock orders.'
            )}
          </p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('পণ্য খুঁজুন...', 'Search products...')}
          className="w-full rounded-xl border border-[#E2DDD5] bg-white px-4 py-2 text-sm sm:w-64"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((product) => {
          const hasLowStock = product.variants.some((v) => v.stock <= product.reorderLevel);
          return (
            <div
              key={product.id}
              className="rounded-2xl border border-[#E2DDD5] bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-full bg-[#E8F3EE] px-2.5 py-0.5 text-xs font-bold text-[#0E5A3B]">
                    {product.category}
                  </span>
                  <h2 className="mt-1.5 text-base font-bold text-[#17231C]">
                    {t(product.nameBn, product.nameEn)}
                  </h2>
                  <p className="text-xs text-[#52635A]">
                    {t('খুচরা:', 'Retail:')} ৳{product.price.toLocaleString()} •{' '}
                    {t('পাইকারি:', 'Wholesale:')} ৳{product.wholesalePrice.toLocaleString()}
                  </p>
                </div>
                {hasLowStock && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {t('লো স্টক', 'Low')}
                  </span>
                )}
              </div>

              <div className="mt-3 space-y-2">
                {product.variants.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-[#17231C]">{v.name}</p>
                      <p className="text-xs text-[#52635A]">
                        {t('স্টক:', 'Avail:')} <strong>{v.stock}</strong> •{' '}
                        {t('রিজার্ভ:', 'Reserved:')} {v.reserved}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => adjustStock(product.id, v.id, -1, 'Manual adjust (-1)')}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DDD5] bg-white hover:bg-slate-100"
                        aria-label={`Decrease stock for ${v.name}`}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustStock(product.id, v.id, 5, 'Restock (+5)')}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0E5A3B] text-white hover:bg-[#09422B]"
                        aria-label={`Restock +5 for ${v.name}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
