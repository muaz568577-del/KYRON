import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, Menu, ShieldCheck, Wifi, WifiOff, X } from 'lucide-react';
import { useKyron } from '../context/KyronContext';
import { Persona } from '../types/kyron';

export const TopNav: React.FC = () => {
  const { lang, toggleLang, t, persona, setPersona, dataSaver, setDataSaver } = useKyron();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { to: '/', labelBn: 'হোম', labelEn: 'Home' },
    { to: '/app', labelBn: 'সেলার অ্যাপ', labelEn: 'Seller App' },
    { to: '/admin', labelBn: 'অ্যাডমিন', labelEn: 'Admin' },
    { to: '/architecture', labelBn: 'আর্কিটেকচার', labelEn: 'Architecture' },
    { to: '/security', labelBn: 'সিকিউরিটি', labelEn: 'Security' },
    { to: '/data', labelBn: 'ডেটা', labelEn: 'Data' },
    { to: '/audit', labelBn: 'অডিট', labelEn: 'Audit' },
    { to: '/docs', labelBn: 'ডক্স', labelEn: 'Docs' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2DDD5] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-2 sm:px-5">
        <div className="flex items-center gap-2.5">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-2 py-1 text-[#0E5A3B] hover:bg-[#E8F3EE]"
            aria-label={t('কাইরন হোম', 'KYRON Home')}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0E5A3B] font-extrabold text-white">
              K
            </div>
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-[#0E5A3B]">
                KYRON
              </span>
              <span className="block text-[11px] font-medium text-[#52635A]">
                {t('এআই কমার্স কো-পাইলট', 'AI Commerce Co-Pilot')}
              </span>
            </div>
          </Link>

          <span className="hidden rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 sm:inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t('সিমুলেটেড ডেমো', 'SIMULATED DEMO')}
          </span>
        </div>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navLinks.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#0E5A3B] text-white'
                    : 'text-[#17231C] hover:bg-[#E8F3EE] hover:text-[#0E5A3B]'
                }`}
              >
                {t(item.labelBn, item.labelEn)}
              </Link>
            );
          })}
        </nav>

        {/* Controls: Persona, Data Saver, Language */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <label className="sr-only" htmlFor="persona-select">
            {t('পার্সোনা পরিবর্তন', 'Switch Persona')}
          </label>
          <select
            id="persona-select"
            value={persona}
            onChange={(e) => setPersona(e.target.value as Persona)}
            className="rounded-xl border border-[#E2DDD5] bg-[#FAF8F5] px-2.5 py-1.5 text-xs font-semibold text-[#17231C] sm:text-sm"
            aria-label={t('পার্সোনা সুইচার', 'Persona switcher')}
          >
            <option value="seller">{t('সেলার (Seller)', 'Seller')}</option>
            <option value="reseller">{t('রিসেলার (Reseller)', 'Reseller')}</option>
            <option value="admin">{t('অ্যাডমিন (Admin)', 'Admin')}</option>
          </select>

          <button
            type="button"
            onClick={() => setDataSaver(!dataSaver)}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold sm:text-sm ${
              dataSaver
                ? 'border-[#0E5A3B] bg-[#E8F3EE] text-[#0E5A3B]'
                : 'border-[#E2DDD5] bg-white text-[#52635A] hover:bg-[#FAF8F5]'
            }`}
            title={t('লো-ব্যান্ডউইথ ডেটা সেভার মোড', 'Low-bandwidth Data Saver mode')}
            aria-label={t('ডেটা সেভার মোড', 'Toggle Data Saver mode')}
          >
            {dataSaver ? <WifiOff className="h-4 w-4" /> : <Wifi className="h-4 w-4" />}
            <span className="hidden xl:inline">{t('ডেটা সেভার', 'Data Saver')}</span>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D96B27] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#B95417] sm:text-sm"
            aria-label={t('ভাষা পরিবর্তন করুন (বাংলা / ইংরেজি)', 'Toggle language (Bangla / English)')}
          >
            <Globe className="h-4 w-4" />
            <span>{lang === 'bn' ? 'EN' : 'বাংলা'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex items-center justify-center rounded-xl border border-[#E2DDD5] p-2 text-[#17231C] lg:hidden"
            aria-label={t('মেনু খুলুন', 'Toggle navigation menu')}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-[#E2DDD5] bg-white px-4 py-3 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => {
              const active =
                item.to === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-center rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    active
                      ? 'bg-[#0E5A3B] text-white'
                      : 'bg-[#FAF8F5] text-[#17231C] hover:bg-[#E8F3EE]'
                  }`}
                >
                  {t(item.labelBn, item.labelEn)}
                </Link>
              );
            })}
            <Link
              to="/presentation"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center rounded-xl bg-[#FAF8F5] px-3 py-2.5 text-sm font-semibold text-[#17231C]"
            >
              {t('প্রেজেন্টেশন', 'Presentation')}
            </Link>
            <Link
              to="/pitchdeck"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center rounded-xl bg-[#FAF8F5] px-3 py-2.5 text-sm font-semibold text-[#17231C]"
            >
              {t('পিচ ডেক', 'Pitch Deck')}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};
