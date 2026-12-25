import { useState } from 'react';
import { Plus, ShieldAlert, Trash2, UserCheck } from 'lucide-react';
import { ACADEMIC_YEARS, CLASS_SECTIONS } from '@/src/data/seedData';
import { useCampus } from '@/src/lib/store';
import type { AcademicYear, ClassSection } from '@/src/types/campus';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';

export function ClassAdvisorAssignmentPage() {
  const { data, session, setRole, assignClassAdvisor, removeClassAdvisor } = useCampus();
  const [department, setDepartment] = useState(data.departments[0]?.name ?? 'Computer Science');
  const [year, setYear] = useState<AcademicYear>('1st Year');
  const [section, setSection] = useState<ClassSection>('A');
  const [advisorFacultyId, setAdvisorFacultyId] = useState(
    data.faculty.find((f) => f.department === (data.departments[0]?.name ?? 'Computer Science'))?.facultyId ??
      data.faculty[0]?.facultyId ??
      ''
  );

  if (session.role !== 'admin') {
    return (
      <div className="sc-card p-8 sm:p-12 text-center max-w-xl mx-auto mt-6">
        <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="font-display font-bold text-xl text-[#172B75] dark:text-white">
          Administrator Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
          Only administrators can assign or change Class Advisors for academic classes.
        </p>
        <button
          type="button"
          onClick={() => setRole('admin')}
          className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm mt-5"
        >
          Switch to Admin Portal
        </button>
      </div>
    );
  }

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    assignClassAdvisor(department, year, section, advisorFacultyId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#172B75] dark:text-white tracking-tight">
          Assign Class Advisors
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Map faculty members to each class by Department, Academic Year, and Section. Newly added
          students are automatically routed to their class advisor.
        </p>
      </div>

      {/* Assignment Form */}
      <form onSubmit={handleAssign} className="sc-card p-5 sm:p-6 space-y-4">
        <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-accent-primary" />
          Assign or Update Class Advisor
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => {
                const nextDept = e.target.value;
                setDepartment(nextDept);
                const match = data.faculty.find((f) => f.department === nextDept);
                if (match) setAdvisorFacultyId(match.facultyId);
              }}
              className="sc-input w-full h-10 px-3 text-sm"
            >
              {data.departments.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Academic Year
            </label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value as AcademicYear)}
              className="sc-input w-full h-10 px-3 text-sm"
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Section
            </label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value as ClassSection)}
              className="sc-input w-full h-10 px-3 text-sm"
            >
              {CLASS_SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  Section {sec}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Class Advisor
            </label>
            <select
              value={advisorFacultyId}
              onChange={(e) => setAdvisorFacultyId(e.target.value)}
              className="sc-input w-full h-10 px-3 text-sm"
            >
              {data.faculty.map((f) => (
                <option key={f.id} value={f.facultyId}>
                  {f.name} ({f.department})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="sc-btn sc-btn-primary px-5 py-2.5 rounded-xl text-sm">
            <Plus className="w-4 h-4" />
            Save Assignment
          </button>
        </div>
      </form>

      {/* Active Assignments Table */}
      <div className="sc-card overflow-hidden min-w-0">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display font-semibold text-base text-[#172B75] dark:text-white">
            Active Class Advisor Assignments ({data.classAdvisors.length})
          </h2>
        </div>
        <div className="w-full overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F5F7FF] dark:bg-[#0d142d] border-b border-slate-200/80 dark:border-slate-800 text-xs font-display font-semibold text-[#172B75]/75 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3">Department</th>
                <th className="px-4 py-3">Year &amp; Section</th>
                <th className="px-4 py-3">Assigned Class Advisor</th>
                <th className="px-4 py-3 text-right">Enrolled Students</th>
                <th className="px-4 py-3">Assigned Date</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.classAdvisors.map((assignment) => {
                const studentCount = data.students.filter(
                  (s) =>
                    s.department === assignment.department &&
                    s.year === assignment.year &&
                    s.section === assignment.section
                ).length;
                return (
                  <tr
                    key={assignment.id}
                    className="hover:bg-[#F5F7FF]/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-3.5 font-medium text-[#172B75] dark:text-slate-100 whitespace-nowrap">
                      {assignment.department}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {assignment.year} · Section {assignment.section}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <AvatarBadge name={assignment.advisorName} size="sm" />
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {assignment.advisorName}
                          </p>
                          <p className="text-[11px] font-mono-data text-slate-500">
                            {assignment.advisorFacultyId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-data font-semibold">
                      {studentCount}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {assignment.assignedDate}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => removeClassAdvisor(assignment.id)}
                        className="sc-btn sc-btn-soft-danger px-2.5 py-1.5 rounded-lg text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
