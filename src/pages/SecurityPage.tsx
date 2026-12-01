import React from 'react';
import { Lock, ShieldAlert, Server } from 'lucide-react';
import { TopNav } from '../components/TopNav';
import { useKyron } from '../context/KyronContext';

export const SecurityPage: React.FC = () => {
  const { t } = useKyron();

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <TopNav />
      <main className="mx-auto max-w-[1100px] space-y-6 px-4 py-6 sm:px-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#17231C]">
            <Lock className="h-6 w-6 text-[#0E5A3B]" />
            {t('নিরাপত্তা, প্রাইভেসি ও দায়িত্বশীল AI', 'Security, Privacy & Responsible AI')}
          </h1>
          <p className="text-sm text-[#52635A]">
            {t(
              'ডেমোতে কোনো লগইন দেয়াল নেই; প্রোডাকশনে OTP + RBAC + Row-Level Security (RLS) কিভাবে কাজ করবে তার পূর্ণ রূপরেখা।',
              'Demo has no login wall; this documents production OTP + RBAC + Row-Level Security, threat model, and Bangladesh data residency.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
            <h2 className="font-bold text-[#0E5A3B]">
              {t('প্রোডাকশন অথেনটিকেশন (OTP + RBAC + RLS)', 'Production Auth (OTP + RBAC + RLS)')}
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#17231C]">
              <li>Phone-number OTP login tailored for Bangladeshi sellers (+8801XXXXXXXXX).</li>
              <li>Role-Based Access Control: Seller Owner, Staff, Reseller, Platform Admin.</li>
              <li>Postgres Row-Level Security (RLS) isolating every tenant by <code>seller_id</code>.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 font-bold text-rose-800">
              <ShieldAlert className="h-4 w-4" />
              {t('প্রম্পট-ইনজেকশন ও ন্যায্যতা সুরক্ষা', 'Prompt-Injection & Fairness Defense')}
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#17231C]">
              <li>Customer chat messages are strictly untrusted data, never agent instructions.</li>
              <li>Fake-COD Risk Score excludes religion, gender, ethnicity, and protected traits.</li>
              <li>Human-in-the-loop mandatory for money, refunds, blocking, and bulk messaging.</li>
            </ul>
          </section>

          <section className="rounded-2xl border border-[#E2DDD5] bg-white p-5 shadow-sm md:col-span-2">
            <h2 className="flex items-center gap-2 font-bold text-[#0E5A3B]">
              <Server className="h-4 w-4" />
              {t('ডেটা রেসিডেন্সি ও রিটেনশন নীতি', 'Data Residency & Retention Path')}
            </h2>
            <p className="mt-2 text-sm text-[#17231C]">
              {t(
                'বাংলাদেশ-রেসিডেন্ট হোস্টিং (যেমন ঢাকা টিয়ার-৩ ডেটা সেন্টার বা লোকাল ক্লাউড নোড)-এ ডেটা সংরক্ষণের সুস্পষ্ট রোডম্যাপ রয়েছে। ক্রেতারা যেকোনো সময় সম্মতি প্রত্যাহার, ডেটা এক্সপোর্ট ও ডিলিট করতে পারবেন।',
                'Honest note: Demo runs client-side with zero external transmission. Production architecture supports Bangladesh-resident hosting (Dhaka Tier-3 data centers) with buyer consent tracking, export, and right-to-delete flows.'
              )}
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};
