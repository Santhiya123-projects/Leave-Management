import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CheckCheck,
  ClipboardList,
  Crown,
  FilePlus2,
  GraduationCap,
  History,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Sun,
  UserCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useCampus } from '@/src/lib/store';
import { isStaffLeavePending, isStudentLeavePending, ROLE_META } from '@/src/lib/workflow';
import type { RoutePath, UserRole } from '@/src/types/campus';
import { BrandMark } from '@/src/components/layout/PublicLayout';
import { ThemeCustomizer } from '@/src/components/ui/ThemeCustomizer';
import { AvatarBadge } from '@/src/components/ui/AvatarBadge';
import { CAMPUS_IMAGES } from '@/src/lib/assets';

interface NavItem {
  label: string;
  path: RoutePath;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

const ROLE_OPTIONS: { id: UserRole; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'class_advisor', label: 'Advisor', icon: UserCheck },
  { id: 'faculty', label: 'Staff', icon: Briefcase },
  { id: 'hod', label: 'HOD', icon: UserCog },
  { id: 'principal', label: 'Principal', icon: Crown },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
];

const PAGE_LABELS: Record<RoutePath, string> = {
  '/': 'Home',
  '/about': 'About Us',
  '/contact': 'Contact Us',
  '/apply': 'Student Leave Application',
  '/dashboard': 'Admin Dashboard',
  '/faculty-dashboard': 'Faculty Dashboard',
  '/faculty-requests': 'Leave Requests',
  '/class-advisor': 'Class Advisor Dashboard',
  '/advisor-assignments': 'Class Advisor Assignments',
  '/hod-dashboard': 'HOD Dashboard',
  '/principal-dashboard': 'Principal Dashboard',
  '/staff-leaves': 'Staff Leave Portal',
  '/student-dashboard': 'Student Dashboard',
  '/students': 'Student Management',
  '/faculty': 'Faculty Management',
  '/leaves': 'Student Leave Management',
  '/history': 'Leave History',
  '/departments': 'Department Management',
  '/reports': 'Reports & Analytics',
};

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const {
    data,
    route,
    navigate,
    theme,
    toggleThemeMode,
    session,
    activeFaculty,
    activeStudent,
    activeHod,
    getAssignedClasses,
    visibleNotifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    setRole,
  } = useCampus();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);

  // Live role-scoped badge counts
  const assignedClasses =
    session.role === 'class_advisor' && activeFaculty
      ? getAssignedClasses(activeFaculty.facultyId)
      : [];
  const advisorPendingCount = assignedClasses.length
    ? data.leaves.filter(
        (l) =>
          l.status === 'Pending with Class Advisor' &&
          assignedClasses.some(
            (c) =>
              c.department === l.department &&
              c.year === l.year &&
              c.section === (l.section ?? 'A')
          )
      ).length
    : 0;

  const hodDept = session.activeHodDepartment;
  const hodPendingCount =
    data.leaves.filter((l) => l.department === hodDept && l.status === 'Pending with HOD').length +
    data.staffLeaves.filter((l) => l.department === hodDept && l.status === 'Pending with HOD').length;

  const principalPendingCount = data.staffLeaves.filter(
    (l) => l.status === 'Pending with Principal/Admin'
  ).length;

  const adminStudentPendingCount = data.leaves.filter((l) => isStudentLeavePending(l.status)).length;
  const adminStaffPendingCount = data.staffLeaves.filter((l) => isStaffLeavePending(l.status)).length;

  const navGroups: NavGroup[] = (() => {
    switch (session.role) {
      case 'student':
        return [
          {
            title: 'Student Leave',
            items: [
              { label: 'My Dashboard', path: '/student-dashboard', icon: LayoutDashboard },
              { label: 'Apply Leave', path: '/apply', icon: FilePlus2 },
              { label: 'Departments', path: '/departments', icon: Building2 },
            ],
          },
        ];
      case 'class_advisor':
        return [
          {
            title: 'Student Leave',
            items: [
              {
                label: 'Advisor Dashboard',
                path: '/class-advisor',
                icon: UserCheck,
                badgeCount: advisorPendingCount,
              },
              { label: 'Leave History', path: '/history', icon: History },
            ],
          },
          {
            title: 'Staff Leave',
            items: [
              { label: 'My Staff Leave', path: '/staff-leaves', icon: Briefcase },
              { label: 'Departments', path: '/departments', icon: Building2 },
            ],
          },
        ];
      case 'faculty':
        return [
          {
            title: 'Staff Leave',
            items: [
              { label: 'Staff Leave Portal', path: '/staff-leaves', icon: Briefcase },
              { label: 'Departments', path: '/departments', icon: Building2 },
            ],
          },
        ];
      case 'hod':
        return [
          {
            title: 'Department Console',
            items: [
              {
                label: 'HOD Dashboard',
                path: '/hod-dashboard',
                icon: UserCog,
                badgeCount: hodPendingCount,
              },
            ],
          },
          {
            title: 'Student Leave',
            items: [
              { label: 'Student Leaves', path: '/leaves', icon: ClipboardList },
              { label: 'Leave History', path: '/history', icon: History },
            ],
          },
          {
            title: 'Staff Leave',
            items: [
              { label: 'Staff Leave Portal', path: '/staff-leaves', icon: Briefcase },
              { label: 'Departments', path: '/departments', icon: Building2 },
            ],
          },
        ];
      case 'principal':
        return [
          {
            title: 'Staff Leave',
            items: [
              {
                label: 'Principal Approvals',
                path: '/principal-dashboard',
                icon: Crown,
                badgeCount: principalPendingCount,
              },
            ],
          },
          {
            title: 'Overview',
            items: [
              { label: 'Reports', path: '/reports', icon: BarChart3 },
              { label: 'Leave History', path: '/history', icon: History },
              { label: 'Departments', path: '/departments', icon: Building2 },
            ],
          },
        ];
      case 'admin':
      default:
        return [
          {
            title: 'Overview',
            items: [
              { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
              { label: 'Reports', path: '/reports', icon: BarChart3 },
            ],
          },
          {
            title: 'Student Leave',
            items: [
              {
                label: 'All Student Leaves',
                path: '/leaves',
                icon: ClipboardList,
                badgeCount: adminStudentPendingCount,
              },
              { label: 'Assign Advisors', path: '/advisor-assignments', icon: UserCheck },
              { label: 'Apply Student Leave', path: '/apply', icon: FilePlus2 },
            ],
          },
          {
            title: 'Staff Leave',
            items: [
              {
                label: 'Principal Approvals',
                path: '/principal-dashboard',
                icon: Crown,
                badgeCount: adminStaffPendingCount,
              },
              { label: 'Staff Leave Portal', path: '/staff-leaves', icon: Briefcase },
            ],
          },
          {
            title: 'Directory',
            items: [
              { label: 'Students', path: '/students', icon: GraduationCap },
              { label: 'Faculty', path: '/faculty', icon: Users },
              { label: 'Departments', path: '/departments', icon: Building2 },
              { label: 'Leave History', path: '/history', icon: History },
            ],
          },
        ];
    }
  })();

  const activeUser: { name: string; subtitle: string; avatar?: string } = (() => {
    if (session.role === 'student' && activeStudent) {
      return {
        name: activeStudent.name,
        subtitle: `${activeStudent.studentId} · Sec ${activeStudent.section ?? 'A'}`,
      };
    }
    if ((session.role === 'class_advisor' || session.role === 'faculty') && activeFaculty) {
      return {
        name: activeFaculty.name,
        subtitle: `${activeFaculty.designation} · ${ROLE_META[session.role].shortLabel}`,
      };
    }
    if (session.role === 'hod' && activeHod) {
      return {
        name: activeHod.name,
        subtitle: `HOD · ${activeHod.department}`,
      };
    }
    if (session.role === 'principal') {
      return {
        name: 'Dr. M. J. Thompson',
        subtitle: 'Principal · Final Staff Approver',
        avatar: CAMPUS_IMAGES.principal,
      };
    }
    return {
      name: 'Dr. M. J. Thompson',
      subtitle: 'Principal · Admin Console',
      avatar: CAMPUS_IMAGES.principal,
    };
  })();

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, left: 0 });
    }
    window.scrollTo({ top: 0, left: 0 });
  }, [route]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const searchResults = quickQuery.trim()
    ? [
        ...data.students
          .filter((s) =>
            `${s.name} ${s.studentId} ${s.department}`.toLowerCase().includes(quickQuery.toLowerCase())
          )
          .slice(0, 3)
          .map((s) => ({
            id: s.id,
            label: s.name,
            meta: `Student · ${s.studentId} · ${s.department} (Sec ${s.section ?? 'A'})`,
            path: (session.role === 'admin'
              ? '/students'
              : session.role === 'class_advisor'
                ? '/class-advisor'
                : session.role === 'hod'
                  ? '/hod-dashboard'
                  : '/principal-dashboard') as RoutePath,
          })),
        ...data.leaves
          .filter((l) =>
            `${l.applicationId} ${l.studentName} ${l.leaveType}`
              .toLowerCase()
              .includes(quickQuery.toLowerCase())
          )
          .slice(0, 2)
          .map((l) => ({
            id: l.id,
            label: `${l.applicationId} — ${l.studentName}`,
            meta: `Student · ${l.leaveType} · ${l.status}`,
            path: (session.role === 'student'
              ? '/student-dashboard'
              : session.role === 'class_advisor'
                ? '/class-advisor'
                : session.role === 'hod'
                  ? '/hod-dashboard'
                  : '/leaves') as RoutePath,
          })),
        ...data.staffLeaves
          .filter((l) =>
            `${l.applicationId} ${l.staffName} ${l.leaveType}`
              .toLowerCase()
              .includes(quickQuery.toLowerCase())
          )
          .slice(0, 2)
          .map((l) => ({
            id: l.id,
            label: `${l.applicationId} — ${l.staffName}`,
            meta: `Staff · ${l.leaveType} · ${l.status}`,
            path: (session.role === 'principal'
              ? '/principal-dashboard'
              : session.role === 'hod'
                ? '/hod-dashboard'
                : '/staff-leaves') as RoutePath,
          })),
      ]
    : [];

  const go = (path: RoutePath) => {
    navigate(path);
    setMobileDrawer(false);
    setNotifOpen(false);
    setProfileOpen(false);
    setSearchFocused(false);
    setQuickQuery('');
  };

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole, true);
    setMobileDrawer(false);
    setProfileOpen(false);
    setNotifOpen(false);
  };

  const renderSidebarBody = (isCollapsed: boolean) => (
    <>
      {!isCollapsed && (
        <div className="px-3 pt-3 pb-1 shrink-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-1 mb-1.5">
            Switch Role
          </p>
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F5F7FF] dark:bg-slate-900 border border-[#172B75]/10 dark:border-slate-800"
            role="tablist"
            aria-label="Portal role switcher"
          >
            {ROLE_OPTIONS.map((opt) => {
              const active = session.role === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleRoleSwitch(opt.id)}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-display font-semibold transition-all duration-150 truncate ${
                    active
                      ? 'bg-gradient-to-r from-[#172B75] via-[#4169E1] to-[#6639C6] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#172B75] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-3 space-y-4 overflow-y-auto" aria-label="Dashboard navigation">
        {navGroups.map((group, gIdx) => (
          <div key={group.title ?? gIdx} className="space-y-1">
            {!isCollapsed && group.title && (
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.title}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = route === item.path;
              return (
                <button
                  key={`${group.title ?? gIdx}-${item.path}`}
                  type="button"
                  onClick={() => go(item.path)}
                  title={isCollapsed ? item.label : undefined}
                  className={`group sc-nav-btn w-full flex items-center ${
                    isCollapsed ? 'justify-center px-2' : 'justify-between px-3.5'
                  } py-2.5 rounded-xl text-sm font-medium whitespace-nowrap ${
                    active
                      ? 'sc-nav-btn-active'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-[#F1EDFF] dark:hover:bg-white/10 hover:text-[#172B75] dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        active ? 'text-white' : 'text-slate-400 group-hover:text-accent-primary'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate font-display">{item.label}</span>}
                  </span>
                  {!isCollapsed && item.badgeCount !== undefined && item.badgeCount > 0 && (
                    <span
                      className={`text-[11px] font-mono-data font-semibold ${
                        active ? 'text-[#20C9E8]' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}

        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
          <button
            type="button"
            onClick={() => go('/')}
            title={isCollapsed ? 'Public Website' : undefined}
            className={`group sc-nav-btn w-full flex items-center ${
              isCollapsed ? 'justify-center px-2' : 'gap-3 px-3.5'
            } py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-[#F1EDFF] dark:hover:bg-white/10 hover:text-[#172B75] dark:hover:text-white whitespace-nowrap`}
          >
            <Home className="w-4 h-4 shrink-0 text-slate-400 group-hover:text-accent-primary" />
            {!isCollapsed && <span className="font-display">Public Website</span>}
          </button>
        </div>
      </nav>

      {/* Bottom Profile Card */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800">
        {isCollapsed ? (
          <div className="flex justify-center">
            <AvatarBadge name={activeUser.name} src={activeUser.avatar} size="sm" />
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-br from-[#F5F7FF] to-[#F1EDFF] dark:from-[#161e42] dark:to-[#1e1b46] p-3 flex items-center gap-3 border border-[#172B75]/8 dark:border-white/10">
            <AvatarBadge name={activeUser.name} src={activeUser.avatar} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-display font-semibold text-[#172B75] dark:text-white truncate">
                {activeUser.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-indigo-200/75 truncate">
                {activeUser.subtitle}
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className="sc-admin-shell h-dvh w-full overflow-hidden flex bg-campus-canvas text-slate-900 dark:text-slate-100 transition-colors">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:flex flex-col h-full bg-white dark:bg-[#0e1531] border-r border-[#172B75]/10 dark:border-slate-800/80 shadow-[4px_0_24px_-20px_rgba(23,43,117,0.3)] transition-all duration-200 shrink-0 no-print overflow-hidden ${
          collapsed ? 'w-[80px]' : 'w-[264px]'
        }`}
      >
        <div
          className={`h-[68px] shrink-0 px-4 flex items-center border-b border-[#172B75]/8 dark:border-slate-800 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => go('/')}
            className="flex items-center gap-2.5 font-outfit font-bold text-lg text-[#172B75] dark:text-white whitespace-nowrap shrink-0 rounded-xl px-1.5 py-1 -ml-1.5 hover:bg-[#F1EDFF]/60 dark:hover:bg-white/5 transition-all"
          >
            <BrandMark />
            {!collapsed && <span>SmartCampus</span>}
          </button>
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="sc-btn-icon p-1.5 rounded-lg text-slate-400"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>
        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="sc-btn-icon p-2 rounded-lg text-slate-400"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}
        {renderSidebarBody(collapsed)}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileDrawer && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-[#070d26]/60 backdrop-blur-xs no-print"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setMobileDrawer(false);
          }}
        >
          <aside className="w-72 max-w-[84vw] h-full bg-white dark:bg-[#0e1531] border-r border-[#172B75]/10 dark:border-slate-800 flex flex-col shadow-2xl overflow-hidden">
            <div className="h-[68px] shrink-0 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => go('/')}
                className="flex items-center gap-2.5 font-outfit font-bold text-lg text-[#172B75] dark:text-white rounded-xl px-1.5 py-1 -ml-1.5 hover:bg-[#F1EDFF]/60 dark:hover:bg-white/5 transition-all"
              >
                <BrandMark />
                SmartCampus
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawer(false)}
                aria-label="Close sidebar"
                className="sc-btn-icon p-1.5 rounded-lg text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarBody(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        <header className="shrink-0 z-30 h-[68px] bg-white/95 dark:bg-[#0e1531]/95 backdrop-blur-lg border-b border-[#172B75]/10 dark:border-slate-800/80 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawer(true)}
              aria-label="Open navigation menu"
              className="lg:hidden sc-btn-icon p-2 text-[#172B75] dark:text-slate-200"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
                SmartCampus
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>
              <span className="font-display font-semibold text-[#172B75] dark:text-white truncate">
                {PAGE_LABELS[route]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Search */}
            <div className="relative hidden md:block w-60 lg:w-72" ref={searchRef}>
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={quickQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search students or leave IDs..."
                className="sc-input w-full h-10 pl-10 pr-3 text-sm"
              />
              {searchFocused && quickQuery.trim() && (
                <div className="absolute right-0 left-0 top-full mt-2 rounded-2xl bg-white dark:bg-[#111834] border border-[#172B75]/10 dark:border-slate-700 shadow-2xl py-1.5 z-40">
                  {searchResults.length === 0 ? (
                    <p className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      No matching students or applications.
                    </p>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={res.id}
                        type="button"
                        onClick={() => go(res.path)}
                        className="w-full text-left px-4 py-2.5 hover:bg-[#F1EDFF] dark:hover:bg-slate-800 hover:shadow-[inset_3px_0_0_var(--sc-primary)] active:scale-[0.985] transition-all duration-150"
                      >
                        <span className="block text-xs font-semibold text-[#172B75] dark:text-slate-100 truncate">
                          {res.label}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {res.meta}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleThemeMode}
              aria-label="Toggle light and dark mode"
              className="sc-btn-icon p-2.5 text-[#172B75] dark:text-slate-200"
            >
              {theme.mode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setThemeOpen(true)}
              aria-label="Customize color theme"
              className="sc-btn-icon p-2.5 text-[#6639C6] dark:text-[#a78bfa]"
            >
              <Palette className="w-4 h-4" />
            </button>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative sc-btn-icon p-2.5 text-[#172B75] dark:text-slate-200"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-gradient-to-r from-[#6639C6] to-[#8755E8] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-2xl bg-white dark:bg-[#111834] border border-[#172B75]/10 dark:border-slate-700 shadow-2xl py-2 z-40 animate-modal-in">
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-xs font-display font-semibold text-[#172B75] dark:text-slate-100">
                      Notifications ({unreadNotificationCount} unread)
                    </span>
                    {unreadNotificationCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="sc-btn sc-btn-soft-primary text-[11px] px-2.5 py-1 rounded-lg"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {visibleNotifications.length === 0 ? (
                      <p className="px-4 py-6 text-xs text-center text-slate-500 dark:text-slate-400">
                        You are all caught up — no notifications yet.
                      </p>
                    ) : (
                      visibleNotifications.slice(0, 10).map((notif) => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(notif.id);
                            go(notif.route);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#F5F7FF] dark:hover:bg-slate-800/70 transition-all duration-150 ${
                            notif.read
                              ? 'opacity-75'
                              : 'bg-[#F1EDFF]/40 dark:bg-indigo-950/30 shadow-[inset_3px_0_0_var(--sc-primary)]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-[#172B75] dark:text-slate-100 truncate">
                              {notif.title}
                            </p>
                            <span className="text-[10px] font-medium uppercase tracking-wide text-slate-400 shrink-0">
                              {notif.category === 'staff_leave'
                                ? 'Staff'
                                : notif.category === 'advisor'
                                  ? 'Advisor'
                                  : 'Student'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                            {notif.message}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1 tabular-nums">
                            {notif.createdAt}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="sc-nav-btn flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-[#F1EDFF] dark:hover:bg-slate-800"
              >
                <AvatarBadge name={activeUser.name} src={activeUser.avatar} size="sm" />
                <span className="hidden xl:block text-left leading-tight">
                  <span className="block text-xs font-display font-semibold text-[#172B75] dark:text-slate-100">
                    {activeUser.name}
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {ROLE_META[session.role].label}
                  </span>
                </span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-[min(16rem,calc(100vw-2rem))] rounded-2xl bg-white dark:bg-[#111834] border border-[#172B75]/10 dark:border-slate-700 shadow-2xl py-2 z-40 animate-modal-in">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-display font-semibold text-[#172B75] dark:text-slate-100 truncate">
                      {activeUser.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {activeUser.subtitle}
                    </p>
                  </div>
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 px-1 mb-1.5">
                      Switch Portal Role
                    </p>
                    <div className="grid grid-cols-3 gap-1">
                      {ROLE_OPTIONS.map((opt) => {
                        const active = session.role === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleRoleSwitch(opt.id)}
                            className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                              active
                                ? 'bg-accent-primary text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-[#F1EDFF]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {(session.role === 'admin' || session.role === 'principal') && (
                    <button
                      type="button"
                      onClick={() => go('/reports')}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-[#F1EDFF] dark:hover:bg-slate-800 hover:text-[#172B75] dark:hover:text-white hover:shadow-[inset_3px_0_0_var(--sc-primary)] active:scale-[0.985] transition-all duration-150"
                    >
                      Reports &amp; Analytics
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      setThemeOpen(true);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-[#F1EDFF] dark:hover:bg-slate-800 hover:text-[#172B75] dark:hover:text-white hover:shadow-[inset_3px_0_0_var(--sc-primary)] active:scale-[0.985] transition-all duration-150"
                  >
                    Appearance Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => go('/')}
                    className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-[#F1EDFF] dark:hover:bg-slate-800 hover:text-[#172B75] dark:hover:text-white hover:shadow-[inset_3px_0_0_var(--sc-primary)] active:scale-[0.985] border-t border-slate-100 dark:border-slate-800 mt-1 pt-2 transition-all duration-150"
                  >
                    Return to Home
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main
          ref={mainRef}
          className="sc-admin-main flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-clip overscroll-contain"
        >
          <div
            key={route}
            className="p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto min-w-0 animate-fade-up"
          >
            {children}
          </div>
        </main>
      </div>

      <ThemeCustomizer open={themeOpen} onClose={() => setThemeOpen(false)} />
    </div>
  );
}
