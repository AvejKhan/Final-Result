import { Globe, Lock, Menu, Phone, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGE_LABELS } from '../i18n';
import type { Language } from '../types';
import { getTelHref } from '../utils/whatsapp';

const LANG_OPTIONS: Language[] = ['en', 'mr', 'hi'];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { siteContent } = useData();

  const navItems = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/services', label: t('nav.services') },
    { to: '/about', label: t('nav.about') },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/testimonials', label: t('nav.testimonials') },
    { to: '/faqs', label: t('nav.faqs') },
    { to: '/contact', label: t('nav.contact') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Info Strip */}
      <div className="bg-navy-950 text-xs text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6 lg:px-8">
          <p className="truncate font-medium">
            {siteContent.hoursWeekdays} · {siteContent.hoursSunday}
          </p>
          <div className="flex items-center gap-4">
            <a
              href={getTelHref(siteContent.primaryPhone)}
              className="inline-flex items-center gap-1.5 font-semibold text-amber-300 transition hover:text-amber-200"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{siteContent.primaryPhone}</span>
            </a>
            <span className="hidden text-slate-400 sm:inline">|</span>
            <a
              href={getTelHref(siteContent.secondaryPhone)}
              className="hidden items-center gap-1 text-slate-300 transition hover:text-white sm:inline-flex"
            >
              <span>{siteContent.secondaryPhone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-navy-700"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="Khan MultiServices Logo"
            className="h-10 w-10 rounded-lg border border-slate-200 object-cover shadow-xs"
          />
          <div className="leading-tight">
            <span className="block font-display text-base font-extrabold tracking-tight text-navy-950 sm:text-lg">
              KHAN <span className="text-saffron-600">MULTISERVICES</span>
            </span>
            <span className="block text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              &amp; CSC Center · Badnapur
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-navy-900/8 text-navy-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Language Switcher + Admin + Mobile Toggle */}
        <div className="flex items-center gap-2">
          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            role="group"
            aria-label="Language switcher"
          >
            <Globe className="mx-1.5 hidden h-3.5 w-3.5 text-slate-500 sm:block" aria-hidden="true" />
            {LANG_OPTIONS.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition ${
                  lang === code
                    ? 'bg-navy-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-pressed={lang === code}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>

          <Link
            to="/admin"
            className="hidden items-center gap-1.5 rounded-lg border border-navy-900/20 bg-navy-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-navy-800 sm:inline-flex"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('nav.admin')}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Mobile Navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex items-center gap-2 border-t border-slate-100 pt-3">
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{t('nav.admin')}</span>
              </Link>
              <a
                href={getTelHref(siteContent.primaryPhone)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-saffron-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{t('common.callNow')}</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
