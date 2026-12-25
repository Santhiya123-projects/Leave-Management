import { useMemo, useState } from 'react';
import { Bar, Line, Pie } from 'react-chartjs-2';
import { BarChart3, Briefcase, Download, GraduationCap, Printer } from 'lucide-react';
import '@/src/lib/charts';
import { getChartColors } from '@/src/lib/charts';
import { downloadCsv } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import { isStaffLeavePending, isStudentLeavePending } from '@/src/lib/workflow';

type ReportMode = 'student' | 'staff' | 'overall';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function ReportsPage() {
  const { data, theme, primaryHex, secondaryHex, pushToast } = useCampus();
  const [reportMode, setReportMode] = useState<ReportMode>('overall');
  const [selectedDept, setSelectedDept] = useState('All');
  const isDark = theme.mode === 'dark';
  const chartColors = getChartColors(isDark);

  const scopedStudentLeaves = useMemo(
    () =>
      selectedDept === 'All'
        ? data.leaves
        : data.leaves.filter((l) => l.department === selectedDept),
    [data.leaves, selectedDept]
  );

  const scopedStaffLeaves = useMemo(
    () =>
      selectedDept === 'All'
        ? data.staffLeaves
        : data.staffLeaves.filter((l) => l.department === selectedDept),
    [data.staffLeaves, selectedDept]
  );

  const activeSummary = useMemo(() => {
    const stuPending = scopedStudentLeaves.filter((l) => isStudentLeavePending(l.status)).length;
    const stuApproved = scopedStudentLeaves.filter((l) => l.status === 'Approved').length;
    const stuRejected = scopedStudentLeaves.filter((l) => l.status === 'Rejected').length;
    const stuDays = scopedStudentLeaves.reduce((s, l) => s + l.days, 0);

    const stfPending = scopedStaffLeaves.filter((l) => isStaffLeavePending(l.status)).length;
    const stfApproved = scopedStaffLeaves.filter((l) => l.status === 'Approved').length;
    const stfRejected = scopedStaffLeaves.filter((l) => l.status === 'Rejected').length;
    const stfDays = scopedStaffLeaves.reduce((s, l) => s + l.days, 0);

    if (reportMode === 'student') {
      return {
        total: scopedStudentLeaves.length,
        approved: stuApproved,
        pending: stuPending,
        rejected: stuRejected,
        daysTotal: stuDays,
      };
    }
    if (reportMode === 'staff') {
      return {
        total: scopedStaffLeaves.length,
        approved: stfApproved,
        pending: stfPending,
        rejected: stfRejected,
        daysTotal: stfDays,
      };
    }
    return {
      total: scopedStudentLeaves.length + scopedStaffLeaves.length,
      approved: stuApproved + stfApproved,
      pending: stuPending + stfPending,
      rejected: stuRejected + stfRejected,
      daysTotal: stuDays + stfDays,
    };
  }, [scopedStudentLeaves, scopedStaffLeaves, reportMode]);

  // Live Monthly Volume computed directly from actual stored records
  const monthlyChart = useMemo(() => {
    const stuTotal = new Array(12).fill(0);
    const stuApproved = new Array(12).fill(0);
    const stfTotal = new Array(12).fill(0);
    const stfApproved = new Array(12).fill(0);

    scopedStudentLeaves.forEach((l) => {
      const m = new Date(l.fromDate || l.appliedDate).getMonth();
      if (!Number.isNaN(m) && m >= 0 && m < 12) {
        stuTotal[m] += 1;
        if (l.status === 'Approved') stuApproved[m] += 1;
      }
    });

    scopedStaffLeaves.forEach((l) => {
      const m = new Date(l.fromDate || l.appliedDate).getMonth();
      if (!Number.isNaN(m) && m >= 0 && m < 12) {
        stfTotal[m] += 1;
        if (l.status === 'Approved') stfApproved[m] += 1;
      }
    });

    if (reportMode === 'student') {
      return {
        labels: MONTH_LABELS,
        datasets: [
          {
            label: 'Student Total',
            data: stuTotal,
            borderColor: primaryHex,
            backgroundColor: isDark ? 'rgba(65,105,225,0.2)' : 'rgba(65,105,225,0.12)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
          },
          {
            label: 'Student Approved',
            data: stuApproved,
            borderColor: '#059669',
            backgroundColor: 'transparent',
            tension: 0.35,
            borderWidth: 2,
          },
        ],
      };
    }

    if (reportMode === 'staff') {
      return {
        labels: MONTH_LABELS,
        datasets: [
          {
            label: 'Staff Total',
            data: stfTotal,
            borderColor: '#8755E8',
            backgroundColor: isDark ? 'rgba(135,85,232,0.2)' : 'rgba(135,85,232,0.12)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
          },
          {
            label: 'Staff Approved',
            data: stfApproved,
            borderColor: '#12B8A6',
            backgroundColor: 'transparent',
            tension: 0.35,
            borderWidth: 2,
          },
        ],
      };
    }

    return {
      labels: MONTH_LABELS,
      datasets: [
        {
          label: 'Student Leaves',
          data: stuTotal,
          borderColor: primaryHex,
          backgroundColor: isDark ? 'rgba(65,105,225,0.18)' : 'rgba(65,105,225,0.12)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
        },
        {
          label: 'Staff Leaves',
          data: stfTotal,
          borderColor: '#12B8A6',
          backgroundColor: isDark ? 'rgba(18,184,166,0.16)' : 'rgba(18,184,166,0.1)',
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
        },
      ],
    };
  }, [scopedStudentLeaves, scopedStaffLeaves, reportMode, primaryHex, isDark]);

  const statusPie = useMemo(
    () => ({
      labels: ['Approved', 'Pending', 'Rejected'],
      datasets: [
        {
          data: [activeSummary.approved, activeSummary.pending, activeSummary.rejected],
          backgroundColor: ['#059669', '#d97706', '#e11d48'],
          borderWidth: 0,
        },
      ],
    }),
    [activeSummary]
  );

  // Department Status Stacked Bar (live)
  const deptStacked = useMemo(() => {
    const getList = (deptName: string) => {
      const s = data.leaves.filter((l) => l.department === deptName);
      const t = data.staffLeaves.filter((l) => l.department === deptName);
      if (reportMode === 'student') {
        return {
          approved: s.filter((l) => l.status === 'Approved').length,
          pending: s.filter((l) => isStudentLeavePending(l.status)).length,
          rejected: s.filter((l) => l.status === 'Rejected').length,
        };
      }
      if (reportMode === 'staff') {
        return {
          approved: t.filter((l) => l.status === 'Approved').length,
          pending: t.filter((l) => isStaffLeavePending(l.status)).length,
          rejected: t.filter((l) => l.status === 'Rejected').length,
        };
      }
      return {
        approved:
          s.filter((l) => l.status === 'Approved').length +
          t.filter((l) => l.status === 'Approved').length,
        pending:
          s.filter((l) => isStudentLeavePending(l.status)).length +
          t.filter((l) => isStaffLeavePending(l.status)).length,
        rejected:
          s.filter((l) => l.status === 'Rejected').length +
          t.filter((l) => l.status === 'Rejected').length,
      };
    };

    const departments =
      selectedDept === 'All'
        ? data.departments
        : data.departments.filter((d) => d.name === selectedDept);
    const stats = departments.map((d) => getList(d.name));
    return {
      labels: departments.map((d) => d.code),
      datasets: [
        {
          label: 'Approved',
          data: stats.map((x) => x.approved),
          backgroundColor: '#059669',
          borderRadius: 4,
        },
        {
          label: 'Pending',
          data: stats.map((x) => x.pending),
          backgroundColor: '#d97706',
          borderRadius: 4,
        },
        {
          label: 'Rejected',
          data: stats.map((x) => x.rejected),
          backgroundColor: '#e11d48',
          borderRadius: 4,
        },
      ],
    };
  }, [data.departments, data.leaves, data.staffLeaves, reportMode, selectedDept]);

  // Class-wise student leave statistics (live)
  const classWiseSummary = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        department: string;
        year: string;
        section: string;
        advisorName: string;
        students: number;
        totalApps: number;
        pending: number;
        approved: number;
        rejected: number;
      }
    >();

    const scopedStudents =
      selectedDept === 'All'
        ? data.students
        : data.students.filter((s) => s.department === selectedDept);

    scopedStudents.forEach((s) => {
      const sec = s.section ?? 'A';
      const key = `${s.department} · ${s.year} · Sec ${sec}`;
      if (!map.has(key)) {
        const adv = data.classAdvisors.find(
          (a) => a.department === s.department && a.year === s.year && a.section === sec
        );
        map.set(key, {
          key,
          department: s.department,
          year: s.year,
          section: sec,
          advisorName: adv?.advisorName ?? 'Unassigned',
          students: 0,
          totalApps: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
        });
      }
      map.get(key)!.students += 1;
    });

    scopedStudentLeaves.forEach((l) => {
      const sec = l.section ?? 'A';
      const key = `${l.department} · ${l.year} · Sec ${sec}`;
      if (!map.has(key)) {
        const adv = data.classAdvisors.find(
          (a) => a.department === l.department && a.year === l.year && a.section === sec
        );
        map.set(key, {
          key,
          department: l.department,
          year: l.year,
          section: sec,
          advisorName: adv?.advisorName ?? 'Unassigned',
          students: 0,
          totalApps: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
        });
      }
      const entry = map.get(key)!;
      entry.totalApps += 1;
      if (isStudentLeavePending(l.status)) entry.pending += 1;
      else if (l.status === 'Approved') entry.approved += 1;
      else entry.rejected += 1;
    });

    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
  }, [data.students, data.classAdvisors, scopedStudentLeaves, selectedDept]);

  // Student-wise summary
  const studentSummary = useMemo(() => {
    const scopedStudents =
      selectedDept === 'All'
        ? data.students
        : data.students.filter((s) => s.department === selectedDept);
    return scopedStudents.map((s) => {
      const studentLeaves = data.leaves.filter((l) => l.studentId === s.studentId);
      return {
        ...s,
        totalApps: studentLeaves.length,
        approvedDays: studentLeaves
          .filter((l) => l.status === 'Approved')
          .reduce((a, b) => a + b.days, 0),
        pendingCount: studentLeaves.filter((l) => isStudentLeavePending(l.status)).length,
        rejectedCount: studentLeaves.filter((l) => l.status === 'Rejected').length,
      };
    });
  }, [data.students, data.leaves, selectedDept]);

  // Staff-wise summary
  const staffSummary = useMemo(() => {
    const scopedFaculty =
      selectedDept === 'All'
        ? data.faculty
        : data.faculty.filter((f) => f.department === selectedDept);
    return scopedFaculty.map((f) => {
      const leaves = data.staffLeaves.filter((l) => l.staffId === f.facultyId);
      return {
        ...f,
        totalApps: leaves.length,
        approvedDays: leaves
          .filter((l) => l.status === 'Approved')
          .reduce((a, b) => a + b.days, 0),
        pendingCount: leaves.filter((l) => isStaffLeavePending(l.status)).length,
        rejectedCount: leaves.filter((l) => l.status === 'Rejected').length,
      };
    });
  }, [data.faculty, data.staffLeaves, selectedDept]);

  const handleExportStudentCsv = () => {
    downloadCsv(
      `smartcampus-student-report-${selectedDept.toLowerCase().replace(/\s+/g, '-')}.csv`,
      [
        'Student ID',
        'Name',
        'Department',
        'Year',
        'Section',
        'Attendance %',
        'Applications',
        'Approved Days',
        'Pending',
        'Rejected',
      ],
      studentSummary.map((r) => [
        r.studentId,
        r.name,
        r.department,
        r.year,
        r.section ?? 'A',
        r.attendanceRate,
        r.totalApps,
        r.approvedDays,
        r.pendingCount,
        r.rejectedCount,
      ])
    );
    pushToast('Student report exported', `Downloaded CSV for ${studentSummary.length} students.`);
  };

  const handleExportStaffCsv = () => {
    downloadCsv(
      `smartcampus-staff-report-${selectedDept.toLowerCase().replace(/\s+/g, '-')}.csv`,
      [
        'Staff ID',
        'Name',
        'Department',
        'Designation',
        'Applications',
        'Approved Days',
        'Pending',
        'Rejected',
      ],
      staffSummary.map((r) => [
        r.facultyId,
        r.name,
        r.department,
        r.designation,
        r.totalApps,
        r.approvedDays,
        r.pendingCount,
        r.rejectedCount,
      ])
    );
    pushToast('Staff report exported', `Downloaded CSV for ${staffSummary.length} staff members.`);
  };

  const tooltipConfig = {
    backgroundColor: chartColors.tooltipBg,
    titleColor: chartColors.tooltipText,
    bodyColor: chartColors.tooltipText,
    borderColor: chartColors.tooltipBorder,
    borderWidth: 1,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#172B75] dark:text-white tracking-tight">
            Reports &amp; Analytics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Live dynamic analytics computed directly from stored Student &amp; Staff leave records.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print min-w-0">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            aria-label="Filter report by department"
            className="h-10 max-w-full min-w-0 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm outline-none"
          >
            <option value="All">All Departments</option>
            {data.departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleExportStudentCsv}
            className="sc-btn sc-btn-primary px-3.5 py-2.5 rounded-xl text-xs"
          >
            <Download className="w-4 h-4" />
            Export Student CSV
          </button>
          <button
            type="button"
            onClick={handleExportStaffCsv}
            className="sc-btn sc-btn-success px-3.5 py-2.5 rounded-xl text-xs"
          >
            <Download className="w-4 h-4" />
            Export Staff CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="sc-btn sc-btn-secondary px-3.5 py-2.5 rounded-xl text-xs"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      {/* Report Mode Tabs */}
      <div className="inline-flex flex-wrap p-1 rounded-2xl bg-white dark:bg-slate-900 border border-[#172B75]/10 dark:border-slate-800 shadow-sm no-print">
        {(
          [
            { key: 'overall', label: 'Overall College Analytics', icon: BarChart3 },
            { key: 'student', label: 'Student Leave Reports', icon: GraduationCap },
            { key: 'staff', label: 'Staff Leave Reports', icon: Briefcase },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = reportMode === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setReportMode(tab.key)}
              className={`sc-btn px-4 py-2 rounded-xl text-xs ${
                active ? 'sc-btn-tab-active' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Applications', value: activeSummary.total, gradient: 'bg-gradient-royal-card' },
          { label: 'Approved', value: activeSummary.approved, gradient: 'bg-gradient-emerald-card' },
          { label: 'Pending', value: activeSummary.pending, gradient: 'bg-gradient-amber-card' },
          { label: 'Rejected', value: activeSummary.rejected, gradient: 'bg-gradient-rose-card' },
          { label: 'Total Leave Days', value: activeSummary.daysTotal, gradient: 'bg-gradient-violet-card' },
        ].map((item) => (
          <div
            key={item.label}
            className={`${item.gradient} rounded-2xl p-5 text-white shadow-[0_14px_28px_-14px_rgba(23,43,117,0.45)] print-card hover:-translate-y-0.5 transition-transform`}
          >
            <p className="font-outfit font-bold text-3xl tabular-nums">{item.value}</p>
            <p className="text-xs text-white/90 mt-1 font-medium">{item.label}</p>
          </div>
        ))}
      </section>

      {/* Line & Pie Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 print-card">
          <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-1">
            Monthly Leave Volume (Live)
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Aggregated strictly from stored applications in this browser
          </p>
          <div className="relative h-72 w-full min-w-0">
            <Line
              data={monthlyChart}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { labels: { color: chartColors.text, font: { family: 'Inter', size: 12 } } },
                  tooltip: tooltipConfig,
                },
                scales: {
                  x: { ticks: { color: chartColors.text }, grid: { display: false } },
                  y: {
                    beginAtZero: true,
                    ticks: { color: chartColors.text, precision: 0 },
                    grid: { color: chartColors.grid },
                  },
                },
              }}
            />
          </div>
        </div>

        <div className="xl:col-span-4 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 print-card">
          <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-4">
            Status Ratio ({selectedDept === 'All' ? 'All Depts' : selectedDept})
          </h2>
          <div className="relative h-64 w-full min-w-0">
            <Pie
              data={statusPie}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { color: chartColors.text, font: { family: 'Inter', size: 12 }, padding: 14 },
                  },
                  tooltip: tooltipConfig,
                },
              }}
            />
          </div>
        </div>
      </section>

      {/* Department Status Breakdown */}
      <section className="min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 print-card">
        <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-4">
          Department-wise Status Breakdown ({reportMode === 'overall' ? 'Student + Staff' : reportMode === 'student' ? 'Student Only' : 'Staff Only'})
        </h2>
        <div className="relative h-64 w-full min-w-0">
          <Bar
            data={deptStacked}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { labels: { color: chartColors.text } },
                tooltip: tooltipConfig,
              },
              scales: {
                x: { stacked: true, ticks: { color: chartColors.text }, grid: { display: false } },
                y: {
                  stacked: true,
                  beginAtZero: true,
                  ticks: { color: chartColors.text, precision: 0 },
                  grid: { color: chartColors.grid },
                },
              },
            }}
          />
        </div>
      </section>

      {/* Class-wise Statistics (shown for Overall & Student reports) */}
      {(reportMode === 'student' || reportMode === 'overall') && (
        <section className="sc-card overflow-hidden print-card min-w-0">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Class-wise Student Leave Statistics
            </h2>
            <span className="text-xs font-medium" style={{ color: secondaryHex }}>
              {classWiseSummary.length} classes
            </span>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Class (Dept · Year · Sec)</th>
                  <th className="px-4 py-3">Assigned Advisor</th>
                  <th className="px-4 py-3 text-right">Students</th>
                  <th className="px-4 py-3 text-right">Applications</th>
                  <th className="px-4 py-3 text-right">Pending</th>
                  <th className="px-4 py-3 text-right">Approved</th>
                  <th className="px-6 py-3 text-right">Rejected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {classWiseSummary.map((row) => (
                  <tr key={row.key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {row.key}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.advisorName}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs">{row.students}</td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs">{row.totalApps}</td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs text-amber-700 dark:text-amber-400">
                      {row.pending}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs text-emerald-700 dark:text-emerald-400">
                      {row.approved}
                    </td>
                    <td className="px-6 py-3 text-right font-mono-data text-xs text-rose-700 dark:text-rose-400">
                      {row.rejected}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Student-wise Table */}
      {(reportMode === 'student' || reportMode === 'overall') && (
        <section className="sc-card overflow-hidden print-card min-w-0">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Student Leave Summary
            </h2>
            <span className="text-xs font-medium" style={{ color: secondaryHex }}>
              {studentSummary.length} students
            </span>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Student ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Year &amp; Sec</th>
                  <th className="px-4 py-3 text-right">Attendance</th>
                  <th className="px-4 py-3 text-right">Applications</th>
                  <th className="px-4 py-3 text-right">Approved Days</th>
                  <th className="px-4 py-3 text-right">Pending</th>
                  <th className="px-6 py-3 text-right">Rejected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {studentSummary.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3 font-mono-data text-xs text-slate-600 dark:text-slate-300">
                      {row.studentId}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.department}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.year} · Sec {row.section ?? 'A'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs">
                      {row.attendanceRate.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs">{row.totalApps}</td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs text-emerald-700 dark:text-emerald-400">
                      {row.approvedDays}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs text-amber-700 dark:text-amber-400">
                      {row.pendingCount}
                    </td>
                    <td className="px-6 py-3 text-right font-mono-data text-xs text-rose-700 dark:text-rose-400">
                      {row.rejectedCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Staff-wise Table (shown for Staff & Overall reports) */}
      {(reportMode === 'staff' || reportMode === 'overall') && (
        <section className="sc-card overflow-hidden print-card min-w-0">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-slate-900 dark:text-white">
              Staff-wise Leave Summary
            </h2>
            <span className="text-xs font-medium text-[#12B8A6]">
              {staffSummary.length} staff members
            </span>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Staff ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3 text-right">Applications</th>
                  <th className="px-4 py-3 text-right">Approved Days</th>
                  <th className="px-4 py-3 text-right">Pending</th>
                  <th className="px-6 py-3 text-right">Rejected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {staffSummary.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3 font-mono-data text-xs text-slate-600 dark:text-slate-300">
                      {row.facultyId}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.department}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.designation}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs">{row.totalApps}</td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs text-emerald-700 dark:text-emerald-400">
                      {row.approvedDays}
                    </td>
                    <td className="px-4 py-3 text-right font-mono-data text-xs text-amber-700 dark:text-amber-400">
                      {row.pendingCount}
                    </td>
                    <td className="px-6 py-3 text-right font-mono-data text-xs text-rose-700 dark:text-rose-400">
                      {row.rejectedCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
