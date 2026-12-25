import { useMemo } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Crown,
  GraduationCap,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import '@/src/lib/charts';
import { getChartColors } from '@/src/lib/charts';
import { LEAVE_TYPES } from '@/src/data/seedData';
import { formatShortDate } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import { isStaffLeavePending, isStudentLeavePending } from '@/src/lib/workflow';
import { StatusText } from '@/src/components/ui/StatusText';
import { AnimatedCounter } from '@/src/components/ui/AnimatedCounter';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { CAMPUS_IMAGES } from '@/src/lib/assets';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function DashboardPage() {
  const { data, theme, primaryHex, secondaryHex, navigate } = useCampus();
  const isDark = theme.mode === 'dark';
  const chartColors = getChartColors(isDark);

  const studentStats = useMemo(() => {
    const pendingAdvisor = data.leaves.filter((l) => l.status === 'Pending with Class Advisor').length;
    const pendingHod = data.leaves.filter((l) => l.status === 'Pending with HOD').length;
    const approved = data.leaves.filter((l) => l.status === 'Approved').length;
    const rejected = data.leaves.filter((l) => l.status === 'Rejected').length;
    return {
      total: data.leaves.length,
      pending: pendingAdvisor + pendingHod,
      pendingAdvisor,
      pendingHod,
      approved,
      rejected,
    };
  }, [data.leaves]);

  const staffStats = useMemo(() => {
    const pendingHod = data.staffLeaves.filter((l) => l.status === 'Pending with HOD').length;
    const pendingPrincipal = data.staffLeaves.filter(
      (l) => l.status === 'Pending with Principal/Admin'
    ).length;
    const approved = data.staffLeaves.filter((l) => l.status === 'Approved').length;
    const rejected = data.staffLeaves.filter((l) => l.status === 'Rejected').length;
    return {
      total: data.staffLeaves.length,
      pending: pendingHod + pendingPrincipal,
      pendingHod,
      pendingPrincipal,
      approved,
      rejected,
    };
  }, [data.staffLeaves]);

  const kpiCards = [
    {
      label: 'Total Students',
      value: data.students.length,
      sub: `${data.classAdvisors.length} advisor mappings`,
      icon: GraduationCap,
      gradient: 'bg-gradient-royal-card',
    },
    {
      label: 'Total Staff',
      value: data.faculty.length,
      sub: `${data.departments.length} departments`,
      icon: Users,
      gradient: 'bg-gradient-violet-card',
    },
    {
      label: 'Student Leaves',
      value: studentStats.total,
      sub: `${studentStats.pending} pending`,
      icon: ClipboardList,
      gradient: 'bg-gradient-cyan-card',
    },
    {
      label: 'Staff Leaves',
      value: staffStats.total,
      sub: `${staffStats.pending} pending`,
      icon: Briefcase,
      gradient: 'bg-gradient-amber-card',
    },
    {
      label: 'Total Approved',
      value: studentStats.approved + staffStats.approved,
      sub: `${studentStats.approved} Stu · ${staffStats.approved} Staff`,
      icon: CheckCircle2,
      gradient: 'bg-gradient-emerald-card',
    },
    {
      label: 'Total Pending',
      value: studentStats.pending + staffStats.pending,
      sub: `${studentStats.pendingAdvisor} Adv · ${studentStats.pendingHod + staffStats.pendingHod} HOD · ${staffStats.pendingPrincipal} Prin`,
      icon: Clock3,
      gradient: 'bg-gradient-rose-card',
    },
  ];

  // Dynamically compute monthly leave counts from actual stored records
  const monthlyData = useMemo(() => {
    const stuByMonth = new Array(12).fill(0);
    const staffByMonth = new Array(12).fill(0);

    data.leaves.forEach((l) => {
      const m = new Date(l.fromDate || l.appliedDate).getMonth();
      if (!Number.isNaN(m) && m >= 0 && m < 12) stuByMonth[m] += 1;
    });
    data.staffLeaves.forEach((l) => {
      const m = new Date(l.fromDate || l.appliedDate).getMonth();
      if (!Number.isNaN(m) && m >= 0 && m < 12) staffByMonth[m] += 1;
    });

    return {
      labels: MONTH_LABELS,
      datasets: [
        {
          label: 'Student Leaves',
          data: stuByMonth,
          borderColor: primaryHex,
          backgroundColor: isDark ? 'rgba(65, 105, 225, 0.22)' : 'rgba(65, 105, 225, 0.14)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.8,
          pointRadius: 3.5,
          pointBackgroundColor: primaryHex,
        },
        {
          label: 'Staff Leaves',
          data: staffByMonth,
          borderColor: '#12B8A6',
          backgroundColor: isDark ? 'rgba(18, 184, 166, 0.18)' : 'rgba(18, 184, 166, 0.1)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: 3.5,
          pointBackgroundColor: '#12B8A6',
        },
      ],
    };
  }, [data.leaves, data.staffLeaves, isDark, primaryHex]);

  const deptData = useMemo(() => {
    return {
      labels: data.departments.map((d) => d.code),
      datasets: [
        {
          label: 'Student Leaves',
          data: data.departments.map(
            (d) => data.leaves.filter((l) => l.department === d.name).length
          ),
          backgroundColor: '#4169E1',
          borderRadius: 6,
        },
        {
          label: 'Staff Leaves',
          data: data.departments.map(
            (d) => data.staffLeaves.filter((l) => l.department === d.name).length
          ),
          backgroundColor: '#12B8A6',
          borderRadius: 6,
        },
      ],
    };
  }, [data.departments, data.leaves, data.staffLeaves]);

  const typeData = useMemo(() => {
    return {
      labels: LEAVE_TYPES,
      datasets: [
        {
          data: LEAVE_TYPES.map((t) => data.leaves.filter((l) => l.leaveType === t).length),
          backgroundColor: [primaryHex, secondaryHex, '#e11d48', '#12B8A6', '#20C9E8'],
          borderWidth: 0,
          hoverOffset: 8,
        },
      ],
    };
  }, [data.leaves, primaryHex, secondaryHex]);

  const commonScaleOptions = {
    x: {
      ticks: { color: chartColors.text, font: { family: 'Inter', size: 11 } },
      grid: { display: false },
    },
    y: {
      beginAtZero: true,
      ticks: { color: chartColors.text, font: { family: 'JetBrains Mono', size: 11 }, precision: 0 },
      grid: { color: chartColors.grid },
    },
  };

  const recentStudentLeaves = data.leaves.slice(0, 5);
  const recentStaffLeaves = data.staffLeaves.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#172B75] via-[#4169E1] to-[#6639C6] p-5 sm:p-7 text-white shadow-[0_20px_48px_-20px_rgba(23,43,117,0.65)]">
        <div aria-hidden="true" className="absolute inset-0 bg-hero-mesh opacity-45" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <AvatarBadge name="Dr. M. J. Thompson" src={CAMPUS_IMAGES.principal} size="lg" />
            <div>
              <p className="font-outfit text-xs font-semibold text-[#20C9E8] tracking-wide">
                Academic Governance Overview
              </p>
              <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight mt-0.5">
                SmartCampus Admin Console
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100 mt-1">
                Live Student &amp; Staff leave statistics calculated strictly from current browser
                records.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/advisor-assignments')}
              className="sc-btn sc-btn-glass px-3.5 py-2 rounded-xl text-xs"
            >
              <UserCheck className="w-4 h-4" />
              Assign Advisors
            </button>
            <button
              type="button"
              onClick={() => navigate('/hod-dashboard')}
              className="sc-btn sc-btn-glass px-3.5 py-2 rounded-xl text-xs"
            >
              <UserCog className="w-4 h-4" />
              HOD Console
            </button>
            <button
              type="button"
              onClick={() => navigate('/principal-dashboard')}
              className="sc-btn sc-btn-secondary px-3.5 py-2 rounded-xl text-xs"
            >
              <Crown className="w-4 h-4" />
              Principal Approvals
            </button>
            <button
              type="button"
              onClick={() => navigate('/reports')}
              className="sc-btn sc-btn-success px-3.5 py-2 rounded-xl text-xs"
            >
              <BarChart3 className="w-4 h-4" />
              Reports
            </button>
          </div>
        </div>
      </section>

      {/* 6 Dynamic KPI Cards */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`${item.gradient} rounded-2xl p-4 sm:p-5 text-white shadow-[0_14px_28px_-14px_rgba(23,43,117,0.5)] hover:-translate-y-1 transition-transform duration-200`}
            >
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <p className="font-outfit font-bold text-3xl tabular-nums">
                <AnimatedCounter value={item.value} />
              </p>
              <p className="text-xs font-medium text-white/95 mt-1">{item.label}</p>
              <p className="text-[10px] text-white/75 mt-0.5 truncate">{item.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 min-w-0 sc-card p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
              Monthly Leave Volume (Live Records)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Student and Staff applications grouped by start month from local storage
            </p>
          </div>
          <div className="relative h-72 w-full min-w-0">
            <Line
              data={monthlyData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                      color: chartColors.text,
                      boxWidth: 10,
                      boxHeight: 10,
                      usePointStyle: true,
                      font: { family: 'Inter', size: 12 },
                    },
                  },
                  tooltip: {
                    backgroundColor: chartColors.tooltipBg,
                    titleColor: chartColors.tooltipText,
                    bodyColor: chartColors.tooltipText,
                    borderColor: chartColors.tooltipBorder,
                    borderWidth: 1,
                  },
                },
                scales: commonScaleOptions,
              }}
            />
          </div>
        </div>

        <div className="xl:col-span-4 min-w-0 sc-card p-5 sm:p-6 flex flex-col">
          <div className="mb-4">
            <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
              Student Leave Types
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live category breakdown ({data.leaves.length} total)
            </p>
          </div>
          <div className="relative h-56 w-full min-w-0 my-auto">
            <Doughnut
              data={typeData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '64%',
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      color: chartColors.text,
                      boxWidth: 10,
                      usePointStyle: true,
                      font: { family: 'Inter', size: 11 },
                      padding: 12,
                    },
                  },
                  tooltip: {
                    backgroundColor: chartColors.tooltipBg,
                    titleColor: chartColors.tooltipText,
                    bodyColor: chartColors.tooltipText,
                    borderColor: chartColors.tooltipBorder,
                    borderWidth: 1,
                  },
                },
              }}
            />
          </div>
        </div>
      </section>

      {/* Department Bar + Activity */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 min-w-0 sc-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="min-w-0">
              <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
                Department-wise Student vs. Staff Leaves
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live counts across all {data.departments.length} departments
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/departments')}
              className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs shrink-0"
            >
              Departments
            </button>
          </div>
          <div className="relative h-64 w-full min-w-0">
            <Bar
              data={deptData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    labels: { color: chartColors.text, font: { family: 'Inter', size: 11 } },
                  },
                  tooltip: {
                    backgroundColor: chartColors.tooltipBg,
                    titleColor: chartColors.tooltipText,
                    bodyColor: chartColors.tooltipText,
                    borderColor: chartColors.tooltipBorder,
                    borderWidth: 1,
                  },
                },
                scales: commonScaleOptions,
              }}
            />
          </div>
        </div>

        <div className="xl:col-span-5 min-w-0 sc-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
              Recent Activity
            </h2>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs"
            >
              History
            </button>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.activities.slice(0, 6).map((act) => (
              <li
                key={act.id}
                className="py-2.5 first:pt-1 last:pb-0 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#172B75] dark:text-slate-100 truncate">
                    {act.action}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {act.actor} · <span className="font-mono-data">{act.target}</span>
                  </p>
                </div>
                <span className="text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                  {act.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Split Queues: Student & Staff */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="sc-card overflow-hidden min-w-0">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
                Recent Student Leaves
              </h2>
              <p className="text-xs text-slate-500">
                {studentStats.pendingAdvisor} with Advisor · {studentStats.pendingHod} with HOD
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/leaves')}
              className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs shrink-0"
            >
              Manage
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentStudentLeaves.map((leave) => (
              <li
                key={leave.id}
                className="px-5 py-3 flex items-center justify-between gap-3 text-xs hover:bg-[#F5F7FF]/70 dark:hover:bg-white/4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#172B75] dark:text-slate-100 truncate">
                    {leave.studentName}{' '}
                    <span className="font-mono-data text-slate-400">
                      ({leave.department} · Sec {leave.section ?? 'A'})
                    </span>
                  </p>
                  <p className="text-slate-500 tabular-nums mt-0.5">
                    {leave.leaveType} · {formatShortDate(leave.fromDate)} ({leave.days}d)
                  </p>
                </div>
                <div className="shrink-0">
                  <StatusText status={leave.status} />
                </div>
              </li>
            ))}
          </ul>
          {data.leaves.some((l) => isStudentLeavePending(l.status)) && (
            <div className="px-5 py-2.5 bg-[#F5F7FF] dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
              {studentStats.pending} active student leave application
              {studentStats.pending === 1 ? '' : 's'} awaiting stage review.
            </div>
          )}
        </div>

        <div className="sc-card overflow-hidden min-w-0">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
                Recent Staff Leaves
              </h2>
              <p className="text-xs text-slate-500">
                {staffStats.pendingHod} with HOD · {staffStats.pendingPrincipal} with Principal
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate(staffStats.pendingHod > 0 ? '/hod-dashboard' : '/principal-dashboard')
              }
              className="sc-btn sc-btn-soft-primary px-3 py-1.5 rounded-lg text-xs shrink-0"
            >
              Review
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentStaffLeaves.map((leave) => (
              <li
                key={leave.id}
                className="px-5 py-3 flex items-center justify-between gap-3 text-xs hover:bg-[#F5F7FF]/70 dark:hover:bg-white/4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#172B75] dark:text-slate-100 truncate">
                    {leave.staffName}{' '}
                    <span className="font-mono-data text-slate-400">({leave.department})</span>
                  </p>
                  <p className="text-slate-500 tabular-nums mt-0.5">
                    {leave.leaveType} · {formatShortDate(leave.fromDate)} ({leave.days}d)
                  </p>
                </div>
                <div className="shrink-0">
                  <StatusText status={leave.status} />
                </div>
              </li>
            ))}
          </ul>
          {data.staffLeaves.some((l) => isStaffLeavePending(l.status)) && (
            <div className="px-5 py-2.5 bg-[#F5F7FF] dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
              {staffStats.pending} active staff leave application
              {staffStats.pending === 1 ? '' : 's'} awaiting stage review.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
