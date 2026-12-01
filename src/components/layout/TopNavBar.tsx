import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Globe,
  Menu,
  ShieldCheck,
  UserCheck,
  WifiOff,
  X,
} from 'lucide-react';
import { useKyron } from '../../context/KyronContext';
import { bi, NAV_LABELS, PERSONA_LABELS } from '../../i18n/translations';
import { PersonaRole } from '../../types/kyron';

const PUBLIC_LINKS = [
  { to: '/', label: NAV_LABELS.home },
  { to: '/app', label: NAV_LABELS.workspace },
  { to: '/admin', label: NAV_LABELS.admin },
  { to: '/data', label: NAV_LABELS.data },
  { to: '/security', label: NAV_LABELS.security },
  { to: '/architecture', label: NAV_LABELS.architecture },
  { to: '/audit', label: NAV_LABELS.audit },
  { to: '/presentation', label: NAV_LABELS.presentation },
  { to: '/pitchdeck', label: NAV_LABELS.pitchdeck },
  { to: '/docs', label: NAV_LABELS.docs },
  { to: '/prompt', label: NAV_LABELS.prompt },
];

export const TopNavBar: React.FC<{ darkHero?: boolean }> = ({ darkHero = false }) => {
  const {
    language,
    toggleLanguage,
    persona,
    setPersona,
    dataSaver,
    toggleDataSaver,
    toast,
    clearToast,
  } = useKyron();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [routesDropdownOpen, setRoutesDropdownOpen] = useState(false);

  const primaryLinks = PUBLIC_LINKS.slice(0, 4);
  const secondaryLinks = PUBLIC_LINKS.slice(4);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md ${
          darkHero
            ? 'border-cyan-500/20 bg-[#07111F]/90 text-white'
            : 'border-emerald-900/10 bg-[#FAF9F6]/95 text-slate-900'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              aria-label="KYRON Home"
              className="flex min-h-[44px] items-center gap-2 font-extrabold tracking-tight"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-base font-black text-white shadow-sm">
                K
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-base sm:text-lg">KYRON</span>
                <span
                  className={`text-[10px] font-medium ${
                    darkHero ? 'text-cyan-300' : 'text-emerald-800'
                  }`}
                >
                  {bi('এআই সোশ্যাল কমার্স', 'AI Social Commerce', language)}
                </span>
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
              {primaryLinks.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-emerald-800 text-white'
                        : darkHero
                        ? 'text-slate-200 hover:bg-white/10'
                        : 'text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    {bi(item.label.bn, item.label.en, language)}
                  </Link>
                );
              })}

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setRoutesDropdownOpen((v) => !v)}
                  aria-expanded={routesDropdownOpen}
                  aria-label={bi('সব পেজ দেখুন', 'More platform pages', language)}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold ${
                    darkHero ? 'text-slate-200 hover:bg-white/10' : 'text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  {bi('আরও পেজ', 'More', language)}
                  <ChevronDown className="h-4 w-4" />
                </button>
                {routesDropdownOpen && (
                  <div
                    onMouseLeave={() => setRoutesDropdownOpen(false)}
                    className="absolute left-0 top-full mt-1 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-xl"
                  >
                    {secondaryLinks.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setRoutesDropdownOpen(false)}
                        className={`block rounded-xl px-3 py-2 text-sm font-medium ${
                          location.pathname === item.to
                            ? 'bg-emerald-50 font-bold text-emerald-900'
                            : 'hover:bg-slate-50'
                        }`}
                      >
                        {bi(item.label.bn, item.label.en, language)}
                      </Link>
                    ))}
                    <div className="my-1 border-t border-slate-100" />
                    <Link
                      to="/demo-user"
                      onClick={() => setRoutesDropdownOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-50"
                    >
                      /demo-user · {bi(NAV_LABELS.demoUser.bn, NAV_LABELS.demoUser.en, language)}
                    </Link>
                    <Link
                      to="/demo-admin"
                      onClick={() => setRoutesDropdownOpen(false)}
                      className="block rounded-xl px-3 py-2 text-xs font-semibold text-orange-700 hover:bg-orange-50"
                    >
                      /demo-admin · {bi(NAV_LABELS.demoAdmin.bn, NAV_LABELS.demoAdmin.en, language)}
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Persona Switcher (Role Simulation — No Login Wall) */}
            <div className="hidden items-center gap-1 rounded-xl border border-emerald-700/20 bg-emerald-950/5 px-2 py-1 md:flex">
              <UserCheck className={`h-4 w-4 ${darkHero ? 'text-cyan-300' : 'text-emerald-800'}`} />
              <label htmlFor="persona-select" className="sr-only">
                {bi('ভূমিকা নির্বাচন করুন', 'Switch simulated persona', language)}
              </label>
              <select
                id="persona-select"
                value={persona}
                onChange={(e) => setPersona(e.target.value as PersonaRole)}
                aria-label={bi('পার্সোনা স্যুইচার', 'Role simulation switcher', language)}
                className={`min-h-[36px] cursor-pointer rounded-lg bg-transparent px-1 text-xs font-bold focus:outline-none ${
                  darkHero ? 'text-white [&>option]:text-slate-900' : 'text-slate-900'
                }`}
              >
                <option value="seller">{bi(PERSONA_LABELS.seller.bn, PERSONA_LABELS.seller.en, language)}</option>
                <option value="reseller">{bi(PERSONA_LABELS.reseller.bn, PERSONA_LABELS.reseller.en, language)}</option>
                <option value="admin">{bi(PERSONA_LABELS.admin.bn, PERSONA_LABELS.admin.en, language)}</option>
              </select>
            </div>

            {/* Data Saver Toggle */}
            <button
              type="button"
              onClick={toggleDataSaver}
              aria-pressed={dataSaver}
              aria-label={bi('ডেটা-সেভার মোড', 'Toggle Data-Saver Mode', language)}
              title={bi('কম ব্যান্ডউইথ ডেটা-সেভার মোড', 'Low-bandwidth Data-Saver Mode', language)}
              className={`inline-flex min-h-[44px] items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition ${
                dataSaver
                  ? 'border-orange-400 bg-orange-500 text-white'
                  : darkHero
                  ? 'border-white/20 bg-white/10 text-slate-100 hover:bg-white/20'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <WifiOff className="h-4 w-4" />
              <span className="hidden sm:inline">{bi('ডেটা সেভার', 'Data Saver', language)}</span>
            </button>

            {/* Bilingual Toggle (Bangla default <-> English) */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={bi('ভাষা পরিবর্তন করুন (বাংলা / ইংরেজি)', 'Switch language Bangla / English', language)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-orange-600 px-3 text-xs font-bold text-white shadow-sm hover:bg-orange-700 sm:text-sm"
            >
              <Globe className="h-4 w-4" />
              <span>{language === 'bn' ? 'EN' : 'বাংলা'}</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={bi('নেভিগেশন মেনু', 'Open navigation menu', language)}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border lg:hidden ${
                darkHero ? 'border-white/20 text-white' : 'border-slate-300 text-slate-800'
              }`}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Sub-banner showing no-login-wall honesty & active role */}
        <div
          className={`border-t px-3 py-1 text-center text-xs ${
            darkHero
              ? 'border-cyan-500/15 bg-[#030712]/70 text-cyan-200'
              : 'border-emerald-900/10 bg-emerald-50/80 text-emerald-900'
          }`}
        >
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              {bi(
                `লগইন ছাড়াই উন্মুক্ত ডেমো · সক্রিয় ভূমিকা: ${PERSONA_LABELS[persona].bn}`,
                `Public Demo (No Login Wall) · Active Role: ${PERSONA_LABELS[persona].en}`,
                language
              )}
            </span>
            {persona !== 'seller' && (
              <span className="rounded bg-amber-200/90 px-1.5 py-0.5 text-[11px] font-bold text-amber-950">
                {bi('PII মাস্কড', 'PII Masked', language)}
              </span>
            )}
          </span>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="border-t border-slate-200 bg-white p-4 text-slate-900 shadow-lg lg:hidden">
            <div className="mb-3">
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {bi('ভূমিকা সিমুলেশন (অথ নয়)', 'Persona Switcher (Role Simulation)', language)}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['seller', 'reseller', 'admin'] as PersonaRole[]).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setPersona(role)}
                    className={`rounded-xl px-2 py-2 text-xs font-bold ${
                      persona === role
                        ? 'bg-emerald-800 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    {bi(PERSONA_LABELS[role].bn, PERSONA_LABELS[role].en, language)}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PUBLIC_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-3 text-sm font-semibold ${
                    location.pathname === item.to
                      ? 'bg-emerald-800 text-white'
                      : 'border border-slate-200 bg-[#FAF9F6] text-slate-800'
                  }`}
                >
                  {bi(item.label.bn, item.label.en, language)}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Live Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 max-w-sm rounded-2xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl sm:bottom-6"
        >
          <div className="flex items-start justify-between gap-3">
            <span>{bi(toast.bn, toast.en, language)}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Dismiss notification"
              className="min-h-0 rounded p-0.5 text-slate-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
