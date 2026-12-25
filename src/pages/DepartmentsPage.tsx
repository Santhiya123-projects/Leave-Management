import { useState } from 'react';
import { ArrowRight, Building2, Mail, UserCheck, Users } from 'lucide-react';
import { useCampus } from '@/src/lib/store';
import { isStudentLeavePending } from '@/src/lib/workflow';
import type { Department } from '@/src/types/campus';
import { Modal } from '@/src/components/ui/Modal';

export function DepartmentsPage() {
  const { data, navigate } = useCampus();
  const [selected, setSelected] = useState<Department | null>(null);

  const selectedStudents = selected
    ? data.students.filter((s) => s.department === selected.name)
    : [];
  const selectedFaculty = selected
    ? data.faculty.filter((f) => f.department === selected.name)
    : [];
  const selectedLeaves = selected
    ? data.leaves.filter((l) => l.department === selected.name)
    : [];
  const selectedAdvisors = selected
    ? data.classAdvisors.filter((a) => a.department === selected.name)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
            Department Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Overview of all {data.departments.length} academic departments with live student,
            faculty, and leave counts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/reports')}
          className="sc-btn sc-btn-secondary px-4 py-2.5 rounded-xl text-sm w-fit"
        >
          View Analytics
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {data.departments.map((dept) => {
          const stuCount = data.students.filter((s) => s.department === dept.name).length;
          const facCount = data.faculty.filter((f) => f.department === dept.name).length;
          const leaveCount = data.leaves.filter((l) => l.department === dept.name).length;
          const pendingCount = data.leaves.filter(
            (l) => l.department === dept.name && isStudentLeavePending(l.status)
          ).length;

          return (
            <article
              key={dept.id}
              className="sc-card sc-card-hover p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className="w-12 h-12 rounded-2xl flex items-center justify-center font-outfit text-sm font-bold text-white shrink-0 shadow-md"
                    style={{
                      background: `linear-gradient(135deg, #172B75 0%, ${dept.accentHex} 100%)`,
                    }}
                  >
                    {dept.code}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    Est. {dept.established}
                  </span>
                </div>

                <h2 className="mt-4 font-display font-bold text-lg text-[#172B75] dark:text-white">
                  {dept.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {dept.building} · Head: {dept.hodName}
                </p>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {dept.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="grid grid-cols-3 gap-3 text-center mb-4">
                  <div>
                    <p className="font-display font-bold text-xl text-slate-900 dark:text-white tabular-nums">
                      {stuCount}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Students</p>
                  </div>
                  <div>
                    <p className="font-display font-bold text-xl text-slate-900 dark:text-white tabular-nums">
                      {facCount}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Faculty</p>
                  </div>
                  <div>
                    <p className="font-display font-bold text-xl text-slate-900 dark:text-white tabular-nums">
                      {leaveCount}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Leaves{pendingCount > 0 ? ` (${pendingCount} pend.)` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(dept)}
                  className="w-full sc-btn sc-btn-secondary py-2.5 rounded-xl text-xs"
                >
                  Inspect Department Details
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Detail Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        subtitle={
          selected ? `${selected.code} · ${selected.building} · Est. ${selected.established}` : ''
        }
        size="lg"
      >
        {selected && (
          <div className="space-y-6">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {selected.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-sm">
              <div className="flex items-start gap-2.5">
                <Users className="w-4 h-4 text-accent-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Head of Department</p>
                  <p className="font-semibold text-slate-900 dark:text-white">{selected.hodName}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-accent-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Department Email</p>
                  <p className="font-medium text-slate-900 dark:text-white truncate">
                    {selected.hodEmail}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Programs Offered
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                {selected.programs.map((prog) => (
                  <li key={prog} className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    {prog}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center">
              <div>
                <p className="font-display font-bold text-2xl tabular-nums">
                  {selectedStudents.length}
                </p>
                <p className="text-xs text-slate-500">Students</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl tabular-nums">
                  {selectedFaculty.length}
                </p>
                <p className="text-xs text-slate-500">Faculty</p>
              </div>
              <div>
                <p className="font-display font-bold text-2xl tabular-nums">
                  {selectedLeaves.length}
                </p>
                <p className="text-xs text-slate-500">Leave Requests</p>
              </div>
            </div>

            {selectedAdvisors.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Assigned Class Advisors
                </h3>
                <ul className="space-y-1.5 text-sm">
                  {selectedAdvisors.map((a) => (
                    <li
                      key={a.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F5F7FF] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <span className="inline-flex items-center gap-2 font-medium text-[#172B75] dark:text-indigo-200">
                        <UserCheck className="w-3.5 h-3.5 text-[#4169E1]" />
                        {a.advisorName}
                      </span>
                      <span className="text-slate-500 font-mono-data">
                        {a.year} · Sec {a.section}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedStudents.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Enrolled Students
                </h3>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {selectedStudents.map((s) => (
                    <li key={s.id} className="py-2 flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {s.name}
                      </span>
                      <span className="text-xs text-slate-500 font-mono-data">
                        {s.studentId} · {s.year}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
