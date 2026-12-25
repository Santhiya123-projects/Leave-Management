import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  CalendarDays,
  ChevronDown,
  ClipboardList,
  FileCheck2,
  Mail,
  MessageCircle,
  Palette,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { CAMPUS_IMAGES, GALLERY_ITEMS } from '@/src/lib/assets';
import { LEAVE_GUIDE_ITEMS, TESTIMONIALS } from '@/src/data/seedData';
import { useCampus } from '@/src/lib/store';
import type { RoutePath } from '@/src/types/campus';
import { buildWhatsAppUrl, COLLEGE_CONTACT } from '@/src/lib/exportUtils';
import { useDialogFocus } from '@/src/lib/useDialogFocus';
import { SmartImage } from '@/src/components/ui/SmartImage';
import { ThemeCustomizer } from '@/src/components/ui/ThemeCustomizer';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { ScrollReveal } from '@/src/components/ui/ScrollReveal';

const GUIDE_VISUALS = {
  guidelines: {
    icon: ClipboardList,
    iconBg: 'from-[#172B75] to-[#4169E1]',
    accentText: 'text-[#4169E1] dark:text-[#7da2ff]',
    noteBorder: 'border-[#4169E1]',
    activeRing: 'border-[#4169E1]/45 dark:border-[#4169E1]/60 ring-1 ring-[#4169E1]/15',
  },
  workflow: {
    icon: Workflow,
    iconBg: 'from-[#4169E1] to-[#6639C6]',
    accentText: 'text-[#6639C6] dark:text-[#a78bfa]',
    noteBorder: 'border-[#6639C6]',
    activeRing: 'border-[#6639C6]/45 dark:border-[#8755E8]/60 ring-1 ring-[#6639C6]/15',
  },
  eligibility: {
    icon: CalendarCheck2,
    iconBg: 'from-[#6639C6] to-[#8755E8]',
    accentText: 'text-[#8755E8] dark:text-[#c4b5fd]',
    noteBorder: 'border-[#8755E8]',
    activeRing: 'border-[#8755E8]/45 dark:border-[#8755E8]/60 ring-1 ring-[#8755E8]/15',
  },
  emergency: {
    icon: ShieldAlert,
    iconBg: 'from-[#be123c] to-[#f43f5e]',
    accentText: 'text-[#e11d48] dark:text-[#fda4af]',
    noteBorder: 'border-[#e11d48]',
    activeRing: 'border-[#e11d48]/40 dark:border-[#f43f5e]/55 ring-1 ring-[#e11d48]/15',
  },
  medical: {
    icon: Stethoscope,
    iconBg: 'from-[#0d9488] to-[#12B8A6]',
    accentText: 'text-[#0d9488] dark:text-[#5eead4]',
    noteBorder: 'border-[#12B8A6]',
    activeRing: 'border-[#12B8A6]/45 dark:border-[#12B8A6]/60 ring-1 ring-[#12B8A6]/15',
  },
  holidays: {
    icon: CalendarDays,
    iconBg: 'from-[#0284c7] to-[#20C9E8]',
    accentText: 'text-[#0284c7] dark:text-[#67e8f9]',
    noteBorder: 'border-[#20C9E8]',
    activeRing: 'border-[#20C9E8]/50 dark:border-[#20C9E8]/60 ring-1 ring-[#20C9E8]/20',
  },
} as const;

export function HomePage() {
  const { data, navigate, setRole } = useCampus();
  const openAdmin = (path: RoutePath) => {
    setRole('admin', false);
    navigate(path);
  };
  const [openGuide, setOpenGuide] = useState<number>(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const lightboxRef = useRef<HTMLDivElement>(null);
  useDialogFocus(lightboxIndex !== null, lightboxRef);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % GALLERY_ITEMS.length));
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex]);

  const approvedCount = data.leaves.filter((l) => l.status === 'Approved').length;
  const approvalRate = data.leaves.length
    ? Math.round((approvedCount / data.leaves.length) * 100)
    : 0;

  return (
    <div>
      {/* 1. Dramatic Twilight Royal Campus Hero */}
      <section className="relative min-h-[600px] lg:min-h-[690px] flex items-center overflow-hidden bg-[#172B75]">
        <SmartImage
          src={CAMPUS_IMAGES.hero}
          alt="Illuminated modern university campus reflected in central pool at twilight"
          className="absolute inset-0 w-full h-full object-cover object-center"
          eager
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1642]/92 via-[#172b75]/76 to-[#6639c6]/38"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-65" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 animate-fade-up">
            <p className="font-outfit text-xs sm:text-sm font-semibold tracking-wide text-[#20C9E8] mb-3">
              {COLLEGE_CONTACT.institution} · SmartCampus Portal
            </p>
            <h1
              className="font-outfit font-bold text-white leading-[1.06] tracking-tight text-balance"
              style={{ fontSize: 'clamp(2.4rem, 4.7vw, 4rem)' }}
            >
              Modern leave management built for vibrant campus life.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-indigo-100 leading-relaxed max-w-xl">
              Submit medical, casual, or on-duty requests in minutes, review faculty remarks in one
              unified workflow, and monitor department attendance trends effortlessly.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/apply')}
                className="sc-btn sc-btn-primary animate-gradient-shift px-6 py-3.5 rounded-xl text-sm"
              >
                Apply for Leave
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('features')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="sc-btn sc-btn-glass px-6 py-3.5 rounded-xl text-sm"
              >
                Explore Features
              </button>
              <button
                type="button"
                onClick={() => setThemeOpen(true)}
                className="sc-btn sc-btn-glass px-4 py-3.5 rounded-xl text-xs"
              >
                <Palette className="w-4 h-4" />
                Customize Colors
              </button>
            </div>
          </div>

          {/* Right subtle floating visual card showcasing student collaboration */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="animate-float-slow rounded-3xl overflow-hidden border border-white/20 bg-white/10 backdrop-blur-md shadow-[0_28px_60px_-20px_rgba(7,12,40,0.75)] p-3">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden">
                <SmartImage
                  src={CAMPUS_IMAGES.students}
                  alt="Smiling university students collaborating on terrace with laptops"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-3 pt-4 pb-2 flex items-center justify-between gap-4 text-white">
                <div>
                  <p className="font-display font-semibold text-sm">Connected Student Portal</p>
                  <p className="text-xs text-indigo-100/80 mt-0.5">
                    7 Departments · 5 Leave Categories · Instant Tracking
                  </p>
                </div>
                <span className="font-outfit font-bold text-2xl text-[#20C9E8] tabular-nums">
                  {approvalRate}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Vibrant Gradient KPI Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="rounded-2xl bg-gradient-royal-card text-white p-6 shadow-[0_14px_30px_-14px_rgba(23,43,117,0.6)]">
            <p className="font-outfit font-bold text-4xl tabular-nums">
              <AnimatedCounter value={data.students.length} />
            </p>
            <p className="text-xs sm:text-sm text-indigo-100 mt-1 font-medium">
              Enrolled Student Profiles
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-violet-card text-white p-6 shadow-[0_14px_30px_-14px_rgba(102,57,198,0.6)]">
            <p className="font-outfit font-bold text-4xl tabular-nums">
              <AnimatedCounter value={data.faculty.length} />
            </p>
            <p className="text-xs sm:text-sm text-purple-100 mt-1 font-medium">
              Faculty Advisors &amp; HODs
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-teal-card text-white p-6 shadow-[0_14px_30px_-14px_rgba(18,184,166,0.55)]">
            <p className="font-outfit font-bold text-4xl tabular-nums">
              <AnimatedCounter value={data.departments.length} />
            </p>
            <p className="text-xs sm:text-sm text-teal-50 mt-1 font-medium">
              Academic Departments
            </p>
          </div>
          <div className="rounded-2xl bg-gradient-indigo-card text-white p-6 shadow-[0_14px_30px_-14px_rgba(23,43,117,0.55)]">
            <p className="font-outfit font-bold text-4xl tabular-nums">
              <AnimatedCounter value={approvalRate} suffix="%" />
            </p>
            <p className="text-xs sm:text-sm text-indigo-100 mt-1 font-medium">
              Approval Rate ({data.leaves.length} filed)
            </p>
          </div>
        </div>
      </section>

      {/* 3. About the College Asymmetric Split */}
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[340px] rounded-3xl overflow-hidden shadow-[0_22px_48px_-22px_rgba(23,43,117,0.4)] border border-[#172B75]/10 dark:border-slate-800">
                <SmartImage
                  src={CAMPUS_IMAGES.classroom}
                  alt="Modern university lecture hall with professor and engaged students"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="font-outfit text-xs font-semibold text-[#6639C6] dark:text-[#a78bfa] tracking-wide mb-2">
                About the Institution
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#172B75] dark:text-white tracking-tight text-balance">
                Thoughtful governance for a connected academic community.
              </h2>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {COLLEGE_CONTACT.institution} brings together engineering, commerce, and management
                departments across a sunlit urban campus. SmartCampus simplifies student leave
                submissions, advisor verification, and attendance summaries so everyone stays
                focused on learning.
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 pt-6 border-t border-[#172B75]/10 dark:border-slate-800">
                <div className="p-4 rounded-2xl bg-[#F1EDFF]/80 dark:bg-[#1a1f47]">
                  <p className="font-display font-semibold text-[#172B75] dark:text-white">
                    Same-Day Review Queue
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    Urgent medical and family leaves surface prominently for department heads.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-teal-50/90 dark:bg-teal-950/35">
                  <p className="font-display font-semibold text-[#0f5c55] dark:text-teal-200">
                    Audit-Ready History
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    Every approval saves reviewer name, date, and written remarks for CSV export.
                  </p>
                </div>
              </div>
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="sc-btn sc-btn-soft-primary px-4 py-2 rounded-xl text-sm"
                >
                  Explore college profile
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* 4. Why Choose SmartCampus (Soft Lavender Band) */}
      <section className="bg-lavender-wash border-y border-[#6639C6]/10 dark:border-slate-800/80">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="max-w-2xl mb-12">
              <p className="font-outfit text-xs font-semibold text-[#6639C6] dark:text-[#a78bfa] tracking-wide mb-2">
                Why Choose SmartCampus
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#172B75] dark:text-white tracking-tight text-balance">
                Designed to feel effortless from the very first application.
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  num: '01',
                  title: 'Smart Leave Form',
                  body: 'Instant student lookup, date validation, automatic day counter, and document upload preview.',
                  gradient: 'from-[#172B75] to-[#4169E1]',
                },
                {
                  num: '02',
                  title: 'Visual Dashboards',
                  body: 'Interactive Chart.js trends reveal monthly request volume and approval rates across every school.',
                  gradient: 'from-[#6639C6] to-[#8755E8]',
                },
                {
                  num: '03',
                  title: 'Live Directories',
                  body: 'Search, filter, add, edit, or delete student and faculty profiles directly in local storage.',
                  gradient: 'from-[#0D9488] to-[#12B8A6]',
                },
                {
                  num: '04',
                  title: 'Exportable Reports',
                  body: 'One-click CSV downloads and print-ready summaries built for academic review meetings.',
                  gradient: 'from-[#0284C7] to-[#20C9E8]',
                },
              ].map((item) => (
                <div key={item.num} className="sc-card sc-card-hover p-6">
                  <div
                    className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center font-outfit font-bold text-sm shadow-md`}
                  >
                    {item.num}
                  </div>
                  <h3 className="mt-5 font-display font-semibold text-lg text-[#172B75] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 5. Leave Management Features Bento */}
      <ScrollReveal>
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="max-w-xl">
              <p className="font-outfit text-xs font-semibold text-[#12B8A6] tracking-wide mb-2">
                Platform Modules
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#172B75] dark:text-white tracking-tight text-balance">
                Every workflow connected under one unified interface.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openAdmin('/dashboard')}
              className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm shrink-0"
            >
              Open Admin Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 sc-card sc-card-hover overflow-hidden grid grid-cols-1 sm:grid-cols-2">
              <div className="p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#4169E1] mb-2">
                    Faculty Approval Queue
                  </p>
                  <h3 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
                    Review &amp; Approve with Remarks
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Inspect attached medical certificates, filter by status or department, and record
                    decisions that sync immediately to history logs and charts.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openAdmin('/leaves')}
                  className="mt-6 sc-btn sc-btn-soft-primary px-4 py-2 rounded-xl text-sm w-fit"
                >
                  Open Leave Management
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="min-h-[240px]">
                <SmartImage
                  src={CAMPUS_IMAGES.facultySeminar}
                  alt="Professors collaborating in glass seminar suite"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-[#172B75] to-[#6639C6] text-white p-7 flex flex-col justify-between shadow-[0_18px_36px_-18px_rgba(23,43,117,0.55)]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center mb-5">
                  <FileCheck2 className="w-6 h-6 text-[#20C9E8]" />
                </div>
                <h3 className="font-display font-bold text-xl">5 Structured Leave Types</h3>
                <p className="mt-2.5 text-sm text-indigo-100 leading-relaxed">
                  Dedicated fields for Medical, Casual, Emergency, On-Duty, and Personal leaves with
                  confirmation summaries.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/apply')}
                className="mt-6 sc-btn sc-btn-glass px-4 py-2 rounded-xl text-sm w-fit"
              >
                Start an application
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="sc-card sc-card-hover p-7 flex flex-col justify-between bg-gradient-to-br from-white to-[#F1EDFF] dark:from-[#111834] dark:to-[#1d1c47]">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-gradient-violet-card text-white flex items-center justify-center mb-5 shadow-md">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
                  Student &amp; Faculty Directories
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Switch between card grids and tables, upload photo previews, filter by year, and
                  manage rosters cleanly.
                </p>
              </div>
              <div className="mt-6 flex items-center gap-3 text-sm font-display font-semibold">
                <button
                  type="button"
                  onClick={() => openAdmin('/students')}
                  className="sc-btn sc-btn-soft-primary px-3.5 py-1.5 rounded-lg text-xs"
                >
                  Students
                </button>
                <button
                  type="button"
                  onClick={() => openAdmin('/faculty')}
                  className="sc-btn sc-btn-secondary px-3.5 py-1.5 rounded-lg text-xs"
                >
                  Faculty
                </button>
              </div>
            </div>

            <div className="md:col-span-2 sc-card sc-card-hover overflow-hidden grid grid-cols-1 sm:grid-cols-2">
              <div className="min-h-[240px] order-2 sm:order-1">
                <SmartImage
                  src={CAMPUS_IMAGES.library}
                  alt="Modern central library reading hall"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 flex flex-col justify-between order-1 sm:order-2">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#12B8A6] mb-2">
                    <BarChart3 className="w-4 h-4" />
                    Analytics Studio
                  </div>
                  <h3 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
                    Monthly, Yearly &amp; Department Insights
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Line, bar, stacked bar, and pie visualizations paired with one-click CSV export
                    and print-ready formatting.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openAdmin('/reports')}
                  className="mt-6 sc-btn sc-btn-soft-primary px-4 py-2 rounded-xl text-sm w-fit"
                >
                  Open Reports
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* 6. Rich Campus Image Gallery */}
      <section className="bg-lavender-wash border-y border-[#6639C6]/10 dark:border-slate-800/80">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="max-w-xl mb-10">
              <p className="font-outfit text-xs font-semibold text-[#4169E1] tracking-wide mb-2">
                Campus Gallery
              </p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#172B75] dark:text-white tracking-tight">
                Spaces, people, and academic life.
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {GALLERY_ITEMS.map((item, idx) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group sc-card sc-card-hover overflow-hidden text-left active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4169E1]"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <SmartImage
                      src={item.src}
                      alt={item.title}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-semibold text-[#6639C6] dark:text-[#a78bfa]">
                      {item.category}
                    </p>
                    <p className="text-base font-display font-semibold text-[#172B75] dark:text-white mt-0.5">
                      {item.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 7. Testimonials */}
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-xl mb-12">
            <p className="font-outfit text-xs font-semibold text-[#6639C6] dark:text-[#a78bfa] tracking-wide mb-2">
              Voices from Campus
            </p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#172B75] dark:text-white tracking-tight">
              Relied upon by faculty and students every semester.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <figure
                key={item.name}
                className="sc-card sc-card-hover p-7 flex flex-col justify-between"
              >
                <blockquote className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
                  <p className="font-display font-semibold text-sm text-[#172B75] dark:text-white">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.role}</p>
                  <p className="text-xs font-semibold text-[#12B8A6] mt-2 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {item.metric}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* 8. College Leave Management Guide */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white via-[#F5F7FF] to-white dark:from-[#0d142d] dark:via-[#0b1128] dark:to-[#0d142d] border-t border-[#172B75]/10 dark:border-slate-800">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
            <div className="max-w-2xl mx-auto text-center mb-12 lg:mb-14">
              <p className="font-outfit text-xs font-semibold text-[#4169E1] dark:text-[#20C9E8] tracking-wide mb-2">
                Student &amp; Faculty Policy Reference
              </p>
              <h2 className="font-outfit font-bold text-3xl sm:text-4xl text-[#172B75] dark:text-white tracking-tight">
                College Leave Management Guide
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Click any policy card below for clear rules on filing leave, advisor approvals,
                eligibility quotas, medical proofs, and campus holidays.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 items-start">
              {LEAVE_GUIDE_ITEMS.map((item, idx) => {
                const isOpen = openGuide === idx;
                const visual = GUIDE_VISUALS[item.id];
                const Icon = visual.icon;
                return (
                  <article
                    key={item.id}
                    className={`rounded-2xl border bg-white dark:bg-[#111834] transition-all duration-300 ${
                      isOpen
                        ? `${visual.activeRing} shadow-[0_20px_44px_-22px_rgba(23,43,117,0.34)] dark:shadow-[0_20px_44px_-22px_rgba(0,0,0,0.65)]`
                        : 'border-[#172B75]/10 dark:border-slate-800 shadow-[0_8px_24px_-18px_rgba(23,43,117,0.22)] hover:border-[#4169E1]/35 dark:hover:border-[#8755E8]/40 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-20px_rgba(65,105,225,0.3)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenGuide(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      aria-controls={`guide-panel-${item.id}`}
                      className="group w-full px-5 sm:px-6 py-5 flex items-center gap-4 text-left rounded-2xl active:scale-[0.99] transition-all duration-150"
                    >
                      <span
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${visual.iconBg} text-white flex items-center justify-center shrink-0 shadow-[0_8px_18px_-8px_rgba(23,43,117,0.55)] transition-transform duration-200 group-hover:scale-105`}
                      >
                        <Icon className="w-5 h-5" />
                      </span>

                      <span className="flex-1 min-w-0">
                        <span className="flex items-center gap-2 mb-0.5">
                          <span className={`font-mono-data text-[11px] font-semibold ${visual.accentText}`}>
                            {item.number}
                          </span>
                          <span className="font-display font-semibold text-base text-[#172B75] dark:text-white leading-snug">
                            {item.title}
                          </span>
                        </span>
                        <span className="block text-xs sm:text-[13px] text-slate-500 dark:text-slate-400">
                          {item.summary}
                        </span>
                      </span>

                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 ${
                          isOpen
                            ? `bg-gradient-to-br ${visual.iconBg} text-white shadow-sm`
                            : 'bg-[#F5F7FF] dark:bg-slate-800 text-[#172B75] dark:text-slate-300 group-hover:bg-[#F1EDFF] dark:group-hover:bg-slate-700'
                        }`}
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      id={`guide-panel-${item.id}`}
                      role="region"
                      aria-label={item.title}
                      aria-hidden={!isOpen}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 sm:px-6 pb-6 pt-1 space-y-4">
                          <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
                            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                          <p
                            className={`pl-3.5 border-l-2 ${visual.noteBorder} text-xs font-medium text-[#172B75] dark:text-slate-200 bg-[#F5F7FF] dark:bg-[#0d142d]/80 py-2.5 pr-3 rounded-r-xl`}
                          >
                            <span className={`font-semibold ${visual.accentText}`}>Key Rule: </span>
                            {item.note}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 9. Vibrant Royal Gradient CTA Band */}
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#172B75] via-[#4169E1] to-[#6639C6] p-8 sm:p-12 text-white shadow-[0_24px_56px_-22px_rgba(23,43,117,0.65)]">
            <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-45" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl">
                <h2 className="font-outfit font-bold text-3xl sm:text-4xl tracking-tight text-balance">
                  Need help with leave rules or attendance credit?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-indigo-100 leading-relaxed">
                  Visit the contact page for the embedded campus map, send a demo inquiry, or start
                  a direct WhatsApp conversation with our office.
                </p>
                <div className="mt-5 flex flex-wrap gap-5 text-xs sm:text-sm text-indigo-100">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Phone className="w-4 h-4 text-[#20C9E8]" />
                    {COLLEGE_CONTACT.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-[#20C9E8]" />
                    {COLLEGE_CONTACT.email}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="sc-btn sc-btn-secondary px-6 py-3.5 rounded-xl text-sm"
                >
                  Contact Office
                </button>
                <a
                  href={buildWhatsAppUrl(
                    'Hello SmartCampus Admin Office, I need assistance with a student leave application.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sc-btn sc-btn-success px-6 py-3.5 rounded-xl text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp Support
                </a>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Gallery Lightbox */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Gallery preview: ${GALLERY_ITEMS[lightboxIndex].title}`}
          className="fixed inset-0 z-50 bg-[#070d26]/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            ref={lightboxRef}
            className="max-w-4xl w-full bg-[#111834] rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-black">
              <SmartImage
                src={GALLERY_ITEMS[lightboxIndex].src}
                alt={GALLERY_ITEMS[lightboxIndex].title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close gallery preview"
                className="sc-btn-icon absolute top-3 right-3 p-2 rounded-full bg-slate-950/75 text-white hover:!bg-rose-600 hover:!text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#20C9E8]">
                  {GALLERY_ITEMS[lightboxIndex].category}
                </p>
                <h3 className="text-lg font-display font-semibold text-white">
                  {GALLERY_ITEMS[lightboxIndex].title}
                </h3>
                <p className="text-sm text-indigo-100/80 mt-1">
                  {GALLERY_ITEMS[lightboxIndex].caption}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)
                  }
                  className="sc-btn sc-btn-glass px-4 py-2 rounded-xl text-xs"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)}
                  className="sc-btn sc-btn-primary px-4 py-2 rounded-xl text-xs"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ThemeCustomizer open={themeOpen} onClose={() => setThemeOpen(false)} />
    </div>
  );
}
