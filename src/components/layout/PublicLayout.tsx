import { useEffect, useId, useRef, useState } from 'react';
import {
  ChevronDown,
  Globe,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Palette,
  Phone,
  Sun,
  X,
} from 'lucide-react';
import { useCampus } from '@/src/lib/store';
import { buildWhatsAppUrl, COLLEGE_CONTACT } from '@/src/lib/exportUtils';
import type { RoutePath, UserRole } from '@/src/types/campus';
import { ThemeCustomizer } from '@/src/components/ui/ThemeCustomizer';
import { useDialogFocus } from '@/src/lib/useDialogFocus';

export function BrandMark() {
  const gradientId = useId();
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-sm"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#172B75" />
          <stop offset="52%" stopColor="var(--sc-primary)" />
          <stop offset="100%" stopColor="var(--sc-secondary)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="10" fill={`url(#${gradientId})`} />
      <path d="M16 8L7 12.4L16 16.8L25 12.4L16 8Z" fill="white" />
      <path
        d="M10.2 15.1V19.6C10.2 21.1 12.8 22.8 16 22.8C19.2 22.8 21.8 21.1 21.8 19.6V15.1"
        stroke="white"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface PublicLayoutProps {
  children: React.ReactNode;
}

const ADMIN_ROUTES: RoutePath[] = [
  '/dashboard',
  '/faculty-dashboard',
  '/faculty-requests',
  '/student-dashboard',
  '/class-advisor',
  '/advisor-assignments',
  '/hod-dashboard',
  '/principal-dashboard',
  '/staff-leaves',
  '/students',
  '/faculty',
  '/leaves',
  '/history',
  '/departments',
  '/reports',
];

export function PublicLayout({ children }: PublicLayoutProps) {
  const { route, navigate, theme, toggleThemeMode, setRole } = useCampus();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileDrawerRef = useRef<HTMLElement>(null);
  useDialogFocus(mobileOpen, mobileDrawerRef);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const go = (path: RoutePath, role?: UserRole) => {
    // Keep the active role in sync with the destination so the admin sidebar
    // always matches the page opened from public links.
    if (role) {
      setRole(role, false);
    } else if (ADMIN_ROUTES.includes(path)) {
      setRole('admin', false);
    }
    navigate(path);
    setMobileOpen(false);
    setDropdownOpen(false);
  };

  const navLinkClass = (path: RoutePath) =>
    `sc-nav-btn text-sm font-medium whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg border-b-2 transition-all duration-200 ${
      route === path
        ? 'text-accent-primary border-accent-primary bg-[#F1EDFF]/80 dark:bg-white/10 font-semibold'
        : 'text-slate-700 dark:text-slate-200 border-transparent hover:text-accent-primary hover:bg-[#F1EDFF]/70 dark:hover:bg-white/5'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-campus-canvas text-slate-900 dark:text-slate-100 transition-colors">
      {/* Premium Sticky 3-Zone Header */}
      <header className="sticky top-0 z-40 h-[72px] bg-white/95 dark:bg-[#0d142d]/95 backdrop-blur-lg border-b border-[#172B75]/10 dark:border-slate-800/80 shadow-[0_6px_28px_-20px_rgba(23,43,117,0.35)] no-print">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => go('/')}
            className="flex items-center gap-2.5 text-lg lg:text-xl font-outfit font-bold tracking-tight text-[#172B75] dark:text-white whitespace-nowrap shrink-0 rounded-xl px-2 py-1 -ml-2 hover:bg-[#F1EDFF]/60 dark:hover:bg-white/5 transition-all"
          >
            <BrandMark />
            SmartCampus
          </button>

          {/* Zone 2: Clean Single-Line Links */}
          <nav className="hidden lg:flex items-center gap-2 xl:gap-6 min-w-0" aria-label="Primary navigation">
            <button type="button" onClick={() => go('/')} className={navLinkClass('/')}>
              Home
            </button>
            <button type="button" onClick={() => go('/about')} className={navLinkClass('/about')}>
              About
            </button>
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                aria-controls="academics-dropdown"
                className={`sc-nav-btn inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 px-2.5 py-1.5 rounded-lg border-b-2 transition-all duration-200 ${
                  dropdownOpen
                    ? 'text-accent-primary border-accent-primary bg-[#F1EDFF]/80 dark:bg-white/10 font-semibold'
                    : 'text-slate-700 dark:text-slate-200 border-transparent hover:text-accent-primary hover:bg-[#F1EDFF]/70 dark:hover:bg-white/5'
                }`}
              >
                Academics
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {dropdownOpen && (
                <div
                  id="academics-dropdown"
                  className="absolute left-0 top-full mt-3 w-64 rounded-2xl bg-white dark:bg-[#111834] border border-[#172B75]/10 dark:border-slate-700/70 shadow-[0_24px_48px_-20px_rgba(23,43,117,0.38)] py-2 animate-modal-in overflow-hidden"
                >
                  {[
                    { label: 'Student Portal', desc: 'Track status & advisor/HOD remarks', path: '/student-dashboard' as RoutePath, role: 'student' as const },
                    { label: 'Class Advisor', desc: 'Assigned class verification queue', path: '/class-advisor' as RoutePath, role: 'class_advisor' as const },
                    { label: 'Staff Leave Portal', desc: 'Faculty & staff leave module', path: '/staff-leaves' as RoutePath, role: 'faculty' as const },
                    { label: 'HOD Dashboard', desc: 'Department student & staff review', path: '/hod-dashboard' as RoutePath, role: 'hod' as const },
                    { label: 'Principal Dashboard', desc: 'Final staff leave approvals', path: '/principal-dashboard' as RoutePath, role: 'principal' as const },
                    { label: 'Departments', desc: '7 academic schools & HODs', path: '/departments' as RoutePath },
                    { label: 'Reports & Analytics', desc: 'Live Student & Staff reports', path: '/reports' as RoutePath },
                  ].map((item) => (
                    <button
                      key={item.path}
                      type="button"
                      onClick={() => go(item.path, item.role)}
                      className="w-full text-left px-4 py-2.5 hover:bg-[#F1EDFF] dark:hover:bg-slate-800/80 transition-all duration-150 hover:shadow-[inset_3px_0_0_var(--sc-primary)]"
                    >
                      <span className="block text-sm font-display font-semibold text-[#172B75] dark:text-slate-100">
                        {item.label}
                      </span>
                      <span className="block text-xs text-slate-500 dark:text-slate-400">
                        {item.desc}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="button" onClick={() => go('/contact')} className={navLinkClass('/contact')}>
              Contact
            </button>
            <button
              type="button"
              onClick={() => go('/dashboard')}
              className={navLinkClass('/dashboard')}
            >
              Dashboard
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => go('/apply')}
              className="hidden sm:inline-flex sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm shrink-0"
            >
              Apply for Leave
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden sc-btn-icon p-2 text-[#172B75] dark:text-slate-200"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            ref={mobileDrawerRef}
            aria-label="Mobile navigation"
            className="lg:hidden absolute top-full left-0 right-0 max-h-[calc(100dvh-72px)] overflow-y-auto bg-white dark:bg-[#111834] border-b border-[#172B75]/10 dark:border-slate-800 shadow-2xl px-4 py-4 space-y-1"
          >
            {[
              { label: 'Home', path: '/' as RoutePath },
              { label: 'About Us', path: '/about' as RoutePath },
              { label: 'Departments', path: '/departments' as RoutePath },
              { label: 'Apply for Student Leave', path: '/apply' as RoutePath },
              { label: 'Student Portal', path: '/student-dashboard' as RoutePath, role: 'student' as const },
              { label: 'Class Advisor', path: '/class-advisor' as RoutePath, role: 'class_advisor' as const },
              { label: 'Staff Leave Portal', path: '/staff-leaves' as RoutePath, role: 'faculty' as const },
              { label: 'HOD Dashboard', path: '/hod-dashboard' as RoutePath, role: 'hod' as const },
              { label: 'Principal Dashboard', path: '/principal-dashboard' as RoutePath, role: 'principal' as const },
              { label: 'Admin Dashboard', path: '/dashboard' as RoutePath, role: 'admin' as const },
              { label: 'Leave History', path: '/history' as RoutePath },
              { label: 'Reports & Analytics', path: '/reports' as RoutePath },
              { label: 'Contact Us', path: '/contact' as RoutePath },
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => go(item.path, item.role)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium sc-nav-btn ${
                  route === item.path
                    ? 'sc-nav-btn-active'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-[#F1EDFF] dark:hover:bg-slate-800 hover:text-[#172B75] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="flex items-center gap-2 pt-3 mt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={toggleThemeMode}
                className="flex-1 sc-btn sc-btn-secondary py-2.5 rounded-xl text-xs"
              >
                {theme.mode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {theme.mode === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setThemeDrawerOpen(true);
                }}
                className="flex-1 sc-btn sc-btn-secondary py-2.5 rounded-xl text-xs"
              >
                <Palette className="w-4 h-4" />
                Colors
              </button>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 min-w-0 overflow-x-clip">{children}</main>

      {/* Rich Deep Royal Footer */}
      <footer className="relative overflow-hidden bg-gradient-to-br from-[#0F1B4C] via-[#172B75] to-[#2B1D5C] text-slate-200 border-t border-white/10 no-print">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-hero-mesh opacity-40 pointer-events-none"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => go('/')}
                className="flex items-center gap-2.5 text-xl font-outfit font-bold text-white rounded-xl px-1.5 py-1 -ml-1.5 hover:bg-white/10 transition-all"
              >
                <BrandMark />
                SmartCampus
              </button>
              <p className="text-sm text-indigo-100/80 leading-relaxed max-w-xs">
                Digital college leave management platform for {COLLEGE_CONTACT.institution}. All
                demo workflows persist cleanly in your browser.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={toggleThemeMode}
                  className="sc-btn sc-btn-glass px-3 py-1.5 rounded-lg text-xs"
                >
                  {theme.mode === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {theme.mode === 'dark' ? 'Light' : 'Dark'}
                </button>
                <button
                  type="button"
                  onClick={() => setThemeDrawerOpen(true)}
                  className="sc-btn sc-btn-glass px-3 py-1.5 rounded-lg text-xs"
                >
                  <Palette className="w-3.5 h-3.5" />
                  Theme Colors
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-display font-semibold text-white mb-4">Quick Links</h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Home', path: '/' as RoutePath },
                  { label: 'About the College', path: '/about' as RoutePath },
                  { label: 'Apply for Leave', path: '/apply' as RoutePath },
                  { label: 'Departments', path: '/departments' as RoutePath },
                  { label: 'Contact Us', path: '/contact' as RoutePath },
                ].map((item) => (
                  <li key={item.path}>
                    <button
                      type="button"
                      onClick={() => go(item.path)}
                      className="text-indigo-100/75 hover:text-[#20C9E8] hover:translate-x-1 transition-all duration-150"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-display font-semibold text-white mb-4">Portal Modules</h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Student Portal', path: '/student-dashboard' as RoutePath, role: 'student' as const },
                  { label: 'Class Advisor Portal', path: '/class-advisor' as RoutePath, role: 'class_advisor' as const },
                  { label: 'Staff Leave Portal', path: '/staff-leaves' as RoutePath, role: 'faculty' as const },
                  { label: 'HOD Dashboard', path: '/hod-dashboard' as RoutePath, role: 'hod' as const },
                  { label: 'Principal Dashboard', path: '/principal-dashboard' as RoutePath, role: 'principal' as const },
                  { label: 'Admin Dashboard', path: '/dashboard' as RoutePath, role: 'admin' as const },
                ].map((item) => (
                  <li key={item.path}>
                    <button
                      type="button"
                      onClick={() => go(item.path, item.role)}
                      className="text-indigo-100/75 hover:text-[#20C9E8] hover:translate-x-1 transition-all duration-150"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-display font-semibold text-white mb-4">Campus Office</h3>
              <p className="flex items-start gap-2.5 text-sm text-indigo-100/80 leading-relaxed">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#20C9E8]" />
                {COLLEGE_CONTACT.address}
              </p>
              <p className="flex items-center gap-2.5 text-sm text-indigo-100/80 tabular-nums">
                <Phone className="w-4 h-4 shrink-0 text-[#20C9E8]" />
                {COLLEGE_CONTACT.phone}
              </p>
              <p className="flex items-center gap-2.5 text-sm text-indigo-100/80">
                <Mail className="w-4 h-4 shrink-0 text-[#20C9E8]" />
                {COLLEGE_CONTACT.email}
              </p>
              <a
                href={buildWhatsAppUrl(
                  'Hello SmartCampus Admin Office, I have a question regarding student leave applications.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="sc-btn sc-btn-success mt-2 px-4 py-2.5 rounded-xl text-xs"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-indigo-200/75">
            <p>© {new Date().getFullYear()} SmartCampus · {COLLEGE_CONTACT.institution}. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <a
                href={COLLEGE_CONTACT.mapExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-white hover:-translate-y-0.5 transition-all"
              >
                <Globe className="w-3.5 h-3.5" />
                Campus Map
              </a>
              <button
                type="button"
                onClick={() => go('/history')}
                className="hover:text-white hover:-translate-y-0.5 transition-all"
              >
                Leave Records
              </button>
            </div>
          </div>
        </div>
      </footer>

      <ThemeCustomizer open={themeDrawerOpen} onClose={() => setThemeDrawerOpen(false)} />
    </div>
  );
}
