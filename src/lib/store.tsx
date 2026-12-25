import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CAMPUS_DATA,
  PRIMARY_COLOR_PRESETS,
  SECONDARY_COLOR_PRESETS,
} from '@/src/data/seedData';
import {
  ROLE_META,
  buildClassKey,
  normalizeLegacyStudentStatus,
  nowDateString,
  nowTimeString,
  nowTimestampLabel,
} from '@/src/lib/workflow';
import type {
  AcademicYear,
  ActivityLog,
  CampusNotification,
  CampusStoreData,
  ClassAdvisorAssignment,
  ClassSection,
  ContactMessage,
  Faculty,
  LeaveApplication,
  LeaveStatus,
  RoutePath,
  StaffLeaveApplication,
  Student,
  ThemeConfig,
  ToastMessage,
  UserRole,
  UserSession,
} from '@/src/types/campus';

const DATA_STORAGE_KEY = 'smartcampus_data_v1';
const THEME_STORAGE_KEY = 'smartcampus_theme_v1';
const SESSION_STORAGE_KEY = 'smartcampus_session_v1';

const DEFAULT_THEME: ThemeConfig = {
  mode: 'light',
  primaryId: 'royal-blue',
  secondaryId: 'purple',
};

let idCounter = 0;
/** Collision-resistant local ID (Date.now() alone collides on rapid writes). */
function makeId(prefix: string): string {
  idCounter = (idCounter + 1) % 100000;
  return `${prefix}-${Date.now().toString(36)}-${idCounter}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Generate an application reference number not already present in existing records. */
function makeApplicationId(prefix: string, existingIds: Set<string>): string {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 100; attempt++) {
    const suffix = String(1000 + Math.floor(Math.random() * 9000));
    const candidate = `${prefix}-${year}-${suffix}`;
    if (!existingIds.has(candidate)) return candidate;
  }
  return `${prefix}-${year}-${makeId('ref').replace(/[^a-z0-9]/gi, '').slice(-8).toUpperCase()}`;
}

const VALID_ROLES: UserRole[] = [
  'student',
  'class_advisor',
  'faculty',
  'hod',
  'principal',
  'admin',
];

function readStoredSession(data: CampusStoreData): UserSession {
  const defaultFacultyId =
    data.faculty.find((f) => f.facultyId === 'FAC-1064')?.facultyId ??
    data.faculty[1]?.facultyId ??
    data.faculty[0]?.facultyId ??
    '';
  const defaultStudentId = data.students[0]?.studentId ?? '';
  const defaultHodDept = data.departments[0]?.name ?? 'Computer Science';
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) {
      return {
        role: 'admin',
        activeFacultyId: defaultFacultyId,
        activeStudentId: defaultStudentId,
        activeHodDepartment: defaultHodDept,
      };
    }
    const parsed = JSON.parse(raw) as Partial<UserSession>;
    const role: UserRole =
      parsed.role && VALID_ROLES.includes(parsed.role) ? parsed.role : 'admin';
    const activeFacultyId = data.faculty.some((f) => f.facultyId === parsed.activeFacultyId)
      ? parsed.activeFacultyId!
      : defaultFacultyId;
    const activeStudentId = data.students.some((s) => s.studentId === parsed.activeStudentId)
      ? parsed.activeStudentId!
      : defaultStudentId;
    const activeHodDepartment = data.departments.some((d) => d.name === parsed.activeHodDepartment)
      ? parsed.activeHodDepartment!
      : defaultHodDept;
    return { role, activeFacultyId, activeStudentId, activeHodDepartment };
  } catch {
    return {
      role: 'admin',
      activeFacultyId: defaultFacultyId,
      activeStudentId: defaultStudentId,
      activeHodDepartment: defaultHodDept,
    };
  }
}

function readStoredData(): CampusStoreData {
  try {
    const raw = window.localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return INITIAL_CAMPUS_DATA;
    const parsed = JSON.parse(raw) as Partial<CampusStoreData>;
    if (!Array.isArray(parsed.students) || !Array.isArray(parsed.leaves) || !Array.isArray(parsed.faculty)) {
      return INITIAL_CAMPUS_DATA;
    }

    const departments = parsed.departments?.length
      ? parsed.departments
      : INITIAL_CAMPUS_DATA.departments;

    const students: Student[] = parsed.students.map((s) => {
      const seedMatch = INITIAL_CAMPUS_DATA.students.find((x) => x.studentId === s.studentId);
      return {
        ...s,
        section: s.section === 'B' ? 'B' : s.section === 'A' ? 'A' : (seedMatch?.section ?? 'A'),
      };
    });

    // Ensure seeded advisors exist if migrating from older localStorage snapshot
    const facultyIds = new Set(parsed.faculty.map((f) => f.facultyId));
    const missingSeedFaculty = INITIAL_CAMPUS_DATA.faculty.filter((f) => !facultyIds.has(f.facultyId));
    const faculty: Faculty[] = [...parsed.faculty, ...missingSeedFaculty];

    const leaves: LeaveApplication[] = parsed.leaves.map((l) => {
      const matchingStudent = students.find((s) => s.studentId === l.studentId);
      return {
        ...l,
        section:
          l.section === 'B'
            ? 'B'
            : l.section === 'A'
              ? 'A'
              : (matchingStudent?.section ?? 'A'),
        status: normalizeLegacyStudentStatus(l.status),
      };
    });

    const classAdvisors: ClassAdvisorAssignment[] = Array.isArray(parsed.classAdvisors)
      ? parsed.classAdvisors
      : INITIAL_CAMPUS_DATA.classAdvisors;

    const staffLeaves: StaffLeaveApplication[] = Array.isArray(parsed.staffLeaves)
      ? parsed.staffLeaves
      : INITIAL_CAMPUS_DATA.staffLeaves;

    const notifications: CampusNotification[] = Array.isArray(parsed.notifications)
      ? parsed.notifications
      : INITIAL_CAMPUS_DATA.notifications;

    return {
      departments,
      students,
      faculty,
      classAdvisors,
      leaves,
      staffLeaves,
      notifications,
      activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_CAMPUS_DATA.activities,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch {
    return INITIAL_CAMPUS_DATA;
  }
}

function readStoredTheme(): ThemeConfig {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<ThemeConfig>;
    return {
      mode: parsed.mode === 'dark' ? 'dark' : 'light',
      primaryId: PRIMARY_COLOR_PRESETS.some((p) => p.id === parsed.primaryId)
        ? parsed.primaryId!
        : DEFAULT_THEME.primaryId,
      secondaryId: SECONDARY_COLOR_PRESETS.some((p) => p.id === parsed.secondaryId)
        ? parsed.secondaryId!
        : DEFAULT_THEME.secondaryId,
    };
  } catch {
    return DEFAULT_THEME;
  }
}

export interface LeaveDecisionResult {
  ok: boolean;
  error?: string;
}

interface CampusContextValue {
  data: CampusStoreData;
  theme: ThemeConfig;
  session: UserSession;
  activeFaculty: Faculty | null;
  activeStudent: Student | null;
  activeHod: Faculty | null;
  primaryHex: string;
  secondaryHex: string;
  route: RoutePath;
  navigate: (path: RoutePath) => void;
  setRole: (role: UserRole, redirect?: boolean) => void;
  setActiveFacultyId: (facultyId: string) => void;
  setActiveStudentId: (studentId: string) => void;
  setActiveHodDepartment: (department: string) => void;
  setThemeMode: (mode: 'light' | 'dark') => void;
  toggleThemeMode: () => void;
  setPrimaryColor: (id: string) => void;
  setSecondaryColor: (id: string) => void;
  // Directories
  addStudent: (student: Omit<Student, 'id'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  addFaculty: (member: Omit<Faculty, 'id'>) => void;
  updateFaculty: (member: Faculty) => void;
  deleteFaculty: (id: string) => void;
  // Class Advisor Assignments
  assignClassAdvisor: (
    department: string,
    year: AcademicYear,
    section: ClassSection,
    advisorFacultyId: string
  ) => LeaveDecisionResult;
  removeClassAdvisor: (id: string) => boolean;
  getAdvisorForClass: (
    department: string,
    year: AcademicYear,
    section: ClassSection
  ) => ClassAdvisorAssignment | null;
  getAssignedClasses: (facultyId: string) => ClassAdvisorAssignment[];
  // Student Leave Workflow (Student -> Class Advisor -> HOD -> Final)
  submitLeave: (
    payload: Omit<
      LeaveApplication,
      'id' | 'applicationId' | 'status' | 'appliedDate' | 'appliedTime' | 'decisionHistory'
    >
  ) => LeaveApplication;
  advisorReviewStudentLeave: (
    id: string,
    action: 'forward' | 'reject',
    remarks: string
  ) => LeaveDecisionResult;
  hodReviewStudentLeave: (
    id: string,
    action: 'approve' | 'reject',
    remarks: string
  ) => LeaveDecisionResult;
  updateLeaveStatus: (
    id: string,
    status: 'Approved' | 'Rejected',
    remarks: string,
    reviewedBy?: string
  ) => LeaveDecisionResult;
  deleteLeave: (id: string) => boolean;
  // Staff Leave Workflow (Staff -> HOD -> Principal/Admin -> Final)
  submitStaffLeave: (
    payload: Omit<
      StaffLeaveApplication,
      'id' | 'applicationId' | 'status' | 'appliedDate' | 'appliedTime' | 'decisionHistory'
    >
  ) => StaffLeaveApplication;
  hodReviewStaffLeave: (
    id: string,
    action: 'forward' | 'reject',
    remarks: string
  ) => LeaveDecisionResult;
  principalReviewStaffLeave: (
    id: string,
    action: 'approve' | 'reject',
    remarks: string
  ) => LeaveDecisionResult;
  deleteStaffLeave: (id: string) => boolean;
  // Notifications
  visibleNotifications: CampusNotification[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  // Misc
  saveContactMessage: (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => void;
  resetDemoData: () => void;
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const CampusContext = createContext<CampusContextValue | null>(null);

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/about',
  '/contact',
  '/apply',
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

function parseHashRoute(): RoutePath {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  const clean = hash.split('?')[0] as RoutePath;
  return VALID_ROUTES.includes(clean) ? clean : '/';
}

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<CampusStoreData>(() => readStoredData());
  const [theme, setTheme] = useState<ThemeConfig>(() => readStoredTheme());
  const [session, setSession] = useState<UserSession>(() => readStoredSession(data));
  const [route, setRoute] = useState<RoutePath>(() => parseHashRoute());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const primaryPreset = useMemo(
    () => PRIMARY_COLOR_PRESETS.find((p) => p.id === theme.primaryId) ?? PRIMARY_COLOR_PRESETS[0],
    [theme.primaryId]
  );

  const secondaryPreset = useMemo(
    () => SECONDARY_COLOR_PRESETS.find((p) => p.id === theme.secondaryId) ?? SECONDARY_COLOR_PRESETS[0],
    [theme.secondaryId]
  );

  // Sync theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.setProperty('--sc-primary', primaryPreset.hex);
    root.style.setProperty('--sc-primary-hover', primaryPreset.hoverHex);
    root.style.setProperty('--sc-primary-rgb', primaryPreset.rgb);
    root.style.setProperty('--sc-secondary', secondaryPreset.hex);
    root.style.setProperty('--sc-secondary-rgb', secondaryPreset.rgb);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
    } catch {
      // ignore storage quota failures
    }
  }, [theme, primaryPreset, secondaryPreset]);

  // Persist campus data
  useEffect(() => {
    try {
      window.localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota failures
    }
  }, [data]);

  // Persist active session
  useEffect(() => {
    try {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore storage quota failures
    }
  }, [session]);

  const activeFaculty = useMemo(
    () =>
      data.faculty.find((f) => f.facultyId === session.activeFacultyId) ??
      data.faculty.find((f) => f.facultyId === 'FAC-1064') ??
      data.faculty[0] ??
      null,
    [data.faculty, session.activeFacultyId]
  );

  const activeStudent = useMemo(
    () =>
      data.students.find((s) => s.studentId === session.activeStudentId) ??
      data.students[0] ??
      null,
    [data.students, session.activeStudentId]
  );

  const activeHod = useMemo(() => {
    const deptMatch = data.faculty.find(
      (f) => f.department === session.activeHodDepartment && f.designation.toLowerCase().includes('head')
    );
    const deptObj = data.departments.find((d) => d.name === session.activeHodDepartment);
    const byName = deptObj ? data.faculty.find((f) => f.name === deptObj.hodName) : undefined;
    return deptMatch ?? byName ?? data.faculty.find((f) => f.department === session.activeHodDepartment) ?? null;
  }, [data.faculty, data.departments, session.activeHodDepartment]);

  // Sync hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path: RoutePath) => {
    window.location.hash = path === '/' ? '#/' : `#${path}`;
    setRoute(path);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const setRole = useCallback(
    (role: UserRole, redirect = true) => {
      setSession((prev) => ({ ...prev, role }));
      if (redirect) {
        navigate(ROLE_META[role].homeRoute);
      }
    },
    [navigate]
  );

  const setActiveFacultyId = useCallback((facultyId: string) => {
    setSession((prev) => ({ ...prev, activeFacultyId: facultyId }));
  }, []);

  const setActiveStudentId = useCallback((studentId: string) => {
    setSession((prev) => ({ ...prev, activeStudentId: studentId }));
  }, []);

  const setActiveHodDepartment = useCallback((activeHodDepartment: string) => {
    setSession((prev) => ({ ...prev, activeHodDepartment }));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const appendActivity = useCallback(
    (prev: CampusStoreData, entry: Omit<ActivityLog, 'id'>): ActivityLog[] => {
      const next: ActivityLog = { id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, ...entry };
      return [next, ...prev.activities].slice(0, 20);
    },
    []
  );

  const prependNotification = useCallback(
    (prev: CampusStoreData, entry: Omit<CampusNotification, 'id' | 'read' | 'createdAt'>): CampusNotification[] => {
      const next: CampusNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        createdAt: nowTimestampLabel(),
        read: false,
        ...entry,
      };
      return [next, ...prev.notifications].slice(0, 40);
    },
    []
  );

  const getAdvisorForClass = useCallback(
    (department: string, year: AcademicYear, section: ClassSection): ClassAdvisorAssignment | null => {
      return (
        data.classAdvisors.find(
          (a) => a.department === department && a.year === year && a.section === section
        ) ?? null
      );
    },
    [data.classAdvisors]
  );

  const getAssignedClasses = useCallback(
    (facultyId: string): ClassAdvisorAssignment[] => {
      return data.classAdvisors.filter((a) => a.advisorFacultyId === facultyId);
    },
    [data.classAdvisors]
  );

  // Class Advisor Assignment CRUD
  const assignClassAdvisor = useCallback(
    (
      department: string,
      year: AcademicYear,
      section: ClassSection,
      advisorFacultyId: string
    ): LeaveDecisionResult => {
      if (session.role !== 'admin') {
        const error = 'Only administrators can assign or change Class Advisors.';
        pushToast('Unauthorized action', error, 'error');
        return { ok: false, error };
      }
      const advisor = data.faculty.find((f) => f.facultyId === advisorFacultyId);
      if (!advisor) {
        const error = 'Selected faculty member was not found.';
        pushToast('Assignment failed', error, 'error');
        return { ok: false, error };
      }
      const assignedDate = nowDateString();
      setData((prev) => {
        const existingIdx = prev.classAdvisors.findIndex(
          (a) => a.department === department && a.year === year && a.section === section
        );
        const nextAdvisors = [...prev.classAdvisors];
        if (existingIdx >= 0) {
          nextAdvisors[existingIdx] = {
            ...nextAdvisors[existingIdx],
            advisorFacultyId: advisor.facultyId,
            advisorName: advisor.name,
            assignedDate,
          };
        } else {
          nextAdvisors.unshift({
            id: makeId('adv'),
            department,
            year,
            section,
            advisorFacultyId: advisor.facultyId,
            advisorName: advisor.name,
            assignedDate,
          });
        }
        return {
          ...prev,
          classAdvisors: nextAdvisors,
          notifications: prependNotification(prev, {
            title: 'Class Advisor Assigned',
            message: `${advisor.name} assigned to ${department} · ${year} · Section ${section}.`,
            targetRoles: ['class_advisor', 'admin'],
            targetUserId: advisor.facultyId,
            targetDepartment: department,
            targetClassKey: buildClassKey(department, year, section),
            route: '/class-advisor',
            category: 'advisor',
          }),
          activities: appendActivity(prev, {
            action: `Assigned ${advisor.name} to ${department} (${year} Sec ${section})`,
            actor: 'Admin Office',
            target: advisor.facultyId,
            timestamp: 'Just now',
            category: 'advisor',
          }),
        };
      });
      pushToast(
        'Class Advisor saved',
        `${advisor.name} is now assigned to ${department} · ${year} · Sec ${section}.`
      );
      return { ok: true };
    },
    [appendActivity, data.faculty, prependNotification, pushToast, session.role]
  );

  const removeClassAdvisor = useCallback(
    (id: string): boolean => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can remove assignments.', 'error');
        return false;
      }
      setData((prev) => {
        const target = prev.classAdvisors.find((a) => a.id === id);
        return {
          ...prev,
          classAdvisors: prev.classAdvisors.filter((a) => a.id !== id),
          activities: target
            ? appendActivity(prev, {
                action: `Removed advisor assignment for ${target.department} (${target.year} Sec ${target.section})`,
                actor: 'Admin Office',
                target: target.advisorFacultyId,
                timestamp: 'Just now',
                category: 'advisor',
              })
            : prev.activities,
        };
      });
      pushToast('Assignment removed', 'Class advisor assignment deleted.', 'info');
      return true;
    },
    [appendActivity, pushToast, session.role]
  );

  // Student CRUD (administrator only)
  const addStudent = useCallback(
    (student: Omit<Student, 'id'>) => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can edit the student directory.', 'error');
        return;
      }
      const id = makeId('stu');
      setData((prev) => ({
        ...prev,
        students: [{ id, ...student }, ...prev.students],
        activities: appendActivity(prev, {
          action: `Added student ${student.name} (${student.year} Sec ${student.section})`,
          actor: 'Admin Office',
          target: student.studentId,
          timestamp: 'Just now',
          category: 'student',
        }),
      }));
      pushToast('Student added', `${student.name} (${student.studentId}) saved to directory.`);
    },
    [appendActivity, pushToast, session.role]
  );

  const updateStudent = useCallback(
    (student: Student) => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can edit the student directory.', 'error');
        return;
      }
      setData((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === student.id ? student : s)),
        activities: appendActivity(prev, {
          action: `Updated student profile for ${student.name}`,
          actor: 'Admin Office',
          target: student.studentId,
          timestamp: 'Just now',
          category: 'student',
        }),
      }));
      pushToast('Student updated', `Changes for ${student.name} were saved.`);
    },
    [appendActivity, pushToast, session.role]
  );

  const deleteStudent = useCallback(
    (id: string) => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can edit the student directory.', 'error');
        return;
      }
      setData((prev) => {
        const target = prev.students.find((s) => s.id === id);
        return {
          ...prev,
          students: prev.students.filter((s) => s.id !== id),
          activities: appendActivity(prev, {
            action: `Removed student ${target?.name ?? ''}`,
            actor: 'Admin Office',
            target: target?.studentId ?? id,
            timestamp: 'Just now',
            category: 'student',
          }),
        };
      });
      pushToast('Student removed', 'The student record was deleted from local storage.', 'info');
    },
    [appendActivity, pushToast, session.role]
  );

  // Faculty CRUD (administrator only)
  const addFaculty = useCallback(
    (member: Omit<Faculty, 'id'>) => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can edit the faculty directory.', 'error');
        return;
      }
      const id = makeId('fac');
      setData((prev) => ({
        ...prev,
        faculty: [{ id, ...member }, ...prev.faculty],
        activities: appendActivity(prev, {
          action: `Added faculty member ${member.name}`,
          actor: 'Admin Office',
          target: member.facultyId,
          timestamp: 'Just now',
          category: 'faculty',
        }),
      }));
      pushToast('Faculty added', `${member.name} (${member.facultyId}) added to directory.`);
    },
    [appendActivity, pushToast, session.role]
  );

  const updateFaculty = useCallback(
    (member: Faculty) => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can edit the faculty directory.', 'error');
        return;
      }
      setData((prev) => ({
        ...prev,
        faculty: prev.faculty.map((f) => (f.id === member.id ? member : f)),
        classAdvisors: prev.classAdvisors.map((a) =>
          a.advisorFacultyId === member.facultyId ? { ...a, advisorName: member.name } : a
        ),
        activities: appendActivity(prev, {
          action: `Updated faculty profile for ${member.name}`,
          actor: 'Admin Office',
          target: member.facultyId,
          timestamp: 'Just now',
          category: 'faculty',
        }),
      }));
      pushToast('Faculty updated', `Changes for ${member.name} were saved.`);
    },
    [appendActivity, pushToast, session.role]
  );

  const deleteFaculty = useCallback(
    (id: string) => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can edit the faculty directory.', 'error');
        return;
      }
      setData((prev) => {
        const target = prev.faculty.find((f) => f.id === id);
        return {
          ...prev,
          faculty: prev.faculty.filter((f) => f.id !== id),
          classAdvisors: target
            ? prev.classAdvisors.filter((a) => a.advisorFacultyId !== target.facultyId)
            : prev.classAdvisors,
          activities: appendActivity(prev, {
            action: `Removed faculty member ${target?.name ?? ''}`,
            actor: 'Admin Office',
            target: target?.facultyId ?? id,
            timestamp: 'Just now',
            category: 'faculty',
          }),
        };
      });
      pushToast('Faculty removed', 'The faculty profile was deleted from local storage.', 'info');
    },
    [appendActivity, pushToast, session.role]
  );

  // Student Leave Submission -> Pending with Class Advisor
  const submitLeave = useCallback(
    (
      payload: Omit<
        LeaveApplication,
        'id' | 'applicationId' | 'status' | 'appliedDate' | 'appliedTime' | 'decisionHistory'
      >
    ): LeaveApplication => {
      const id = makeId('lv');
      const applicationId = makeApplicationId(
        'LV',
        new Set(data.leaves.map((l) => l.applicationId))
      );
      const appliedDate = nowDateString();
      const appliedTime = nowTimeString();
      const timestamp = `${appliedDate} ${appliedTime}`;
      const section: ClassSection = payload.section === 'B' ? 'B' : 'A';
      const record: LeaveApplication = {
        id,
        applicationId,
        appliedDate,
        appliedTime,
        status: 'Pending with Class Advisor',
        ...payload,
        section,
        decisionHistory: [
          {
            status: 'Submitted',
            actor: payload.studentName,
            actorId: payload.studentId,
            role: 'student',
            date: appliedDate,
            timestamp,
            stage: 'Application Submitted',
            remarks: `Submitted ${payload.leaveType} (${payload.days}d) for Class Advisor verification.`,
          },
        ],
      };

      const assignedAdvisor = data.classAdvisors.find(
        (a) =>
          a.department === record.department &&
          a.year === record.year &&
          a.section === record.section
      );

      setData((prev) => ({
        ...prev,
        leaves: [record, ...prev.leaves],
        notifications: prependNotification(prev, {
          title: 'New Student Leave Request',
          message: `${record.studentName} (${record.department} · ${record.year} Sec ${record.section}) submitted ${applicationId} (${record.leaveType}).`,
          targetRoles: ['class_advisor', 'admin'],
          targetUserId: assignedAdvisor?.advisorFacultyId,
          targetDepartment: record.department,
          targetClassKey: buildClassKey(record.department, record.year, record.section),
          route: '/class-advisor',
          category: 'student_leave',
        }),
        activities: appendActivity(prev, {
          action: `Submitted ${record.leaveType} request`,
          actor: record.studentName,
          target: record.applicationId,
          timestamp: 'Just now',
          category: 'leave',
        }),
      }));

      pushToast(
        'Leave application submitted',
        `${applicationId} is now Pending with Class Advisor${assignedAdvisor ? ` (${assignedAdvisor.advisorName})` : ''}.`
      );
      return record;
    },
    [appendActivity, data.classAdvisors, data.leaves, prependNotification, pushToast]
  );

  // Stage 1: Class Advisor Review -> Forward to HOD OR Reject (mandatory reason)
  const advisorReviewStudentLeave = useCallback(
    (id: string, action: 'forward' | 'reject', remarks: string): LeaveDecisionResult => {
      if (session.role !== 'class_advisor' && session.role !== 'admin') {
        const error = 'Only the assigned Class Advisor or an Admin can verify student leaves.';
        pushToast('Unauthorized action', error, 'error');
        return { ok: false, error };
      }

      const target = data.leaves.find((l) => l.id === id);
      if (!target) {
        const error = 'Student leave application was not found.';
        pushToast('Action failed', error, 'error');
        return { ok: false, error };
      }

      if (target.status !== 'Pending with Class Advisor') {
        const error = `Request is currently "${target.status}". Duplicate processing is blocked.`;
        pushToast('Stage locked', error, 'info');
        return { ok: false, error };
      }

      if (session.role === 'class_advisor') {
        const advisorId = activeFaculty?.facultyId ?? '';
        const isAssigned = data.classAdvisors.some(
          (a) =>
            a.advisorFacultyId === advisorId &&
            a.department === target.department &&
            a.year === target.year &&
            a.section === target.section
        );
        if (!isAssigned) {
          const error = 'You can only review leave requests for students assigned to your class.';
          pushToast('Unauthorized class access', error, 'error');
          return { ok: false, error };
        }
      }

      const trimmedRemarks = remarks.trim();
      if (action === 'reject' && trimmedRemarks.length < 3) {
        const error = 'Please enter a mandatory rejection reason before rejecting.';
        pushToast('Reason required', error, 'error');
        return { ok: false, error };
      }

      const actorName =
        session.role === 'admin'
          ? 'Dr. M. J. Thompson (Admin)'
          : activeFaculty?.name ?? 'Class Advisor';
      const actorId = session.role === 'admin' ? 'ADMIN' : activeFaculty?.facultyId ?? 'ADVISOR';
      const reviewedDate = nowDateString();
      const reviewedTime = nowTimeString();
      const timestamp = `${reviewedDate} ${reviewedTime}`;
      const nextStatus: LeaveStatus = action === 'forward' ? 'Pending with HOD' : 'Rejected';
      const finalRemarks =
        trimmedRemarks ||
        `Verified by ${actorName} and forwarded to Head of Department.`;

      setData((prev) => ({
        ...prev,
        leaves: prev.leaves.map((l) => {
          if (l.id !== id || l.status !== 'Pending with Class Advisor') return l;
          return {
            ...l,
            status: nextStatus,
            advisorReviewedBy: actorName,
            advisorReviewedById: actorId,
            advisorReviewedDate: reviewedDate,
            advisorReviewedTime: reviewedTime,
            advisorRemarks: finalRemarks,
            reviewedBy: actorName,
            reviewedById: actorId,
            reviewedByRole: session.role,
            reviewedDate,
            remarks: finalRemarks,
            decisionHistory: [
              ...(l.decisionHistory ?? []),
              {
                status: nextStatus,
                actor: actorName,
                actorId,
                role: session.role,
                date: reviewedDate,
                timestamp,
                stage:
                  action === 'forward'
                    ? 'Class Advisor Verification'
                    : 'Class Advisor Rejection',
                remarks: finalRemarks,
              },
            ],
          };
        }),
        notifications: prependNotification(
          prev,
          action === 'forward'
            ? {
                title: 'Student Leave Forwarded to HOD',
                message: `${target.studentName} (${target.applicationId}) verified by ${actorName} and awaiting HOD approval.`,
                targetRoles: ['hod', 'admin'],
                targetDepartment: target.department,
                route: '/hod-dashboard',
                category: 'student_leave',
              }
            : {
                title: 'Leave Application Rejected',
                message: `${target.applicationId} rejected by ${actorName}: ${finalRemarks}`,
                targetRoles: ['student', 'admin'],
                targetUserId: target.studentId,
                targetDepartment: target.department,
                route: '/student-dashboard',
                category: 'student_leave',
              }
        ),
        activities: appendActivity(prev, {
          action:
            action === 'forward'
              ? `Verified & forwarded ${target.studentName} leave to HOD`
              : `Rejected ${target.studentName} leave request`,
          actor: actorName,
          target: target.applicationId,
          timestamp: 'Just now',
          category: 'leave',
        }),
      }));

      pushToast(
        action === 'forward' ? 'Forwarded to HOD' : 'Leave request rejected',
        action === 'forward'
          ? `${target.applicationId} is now Pending with HOD (${target.department}).`
          : `${target.applicationId} rejected with recorded reason.`,
        action === 'forward' ? 'success' : 'info'
      );
      return { ok: true };
    },
    [activeFaculty, appendActivity, data.classAdvisors, data.leaves, prependNotification, pushToast, session.role]
  );

  // Stage 2: HOD Final Review on Student Leave -> Approve OR Reject
  const hodReviewStudentLeave = useCallback(
    (id: string, action: 'approve' | 'reject', remarks: string): LeaveDecisionResult => {
      if (session.role !== 'hod' && session.role !== 'admin') {
        const error = 'Only the Head of Department (HOD) or an Admin can give final student leave approval.';
        pushToast('Unauthorized action', error, 'error');
        return { ok: false, error };
      }

      const target = data.leaves.find((l) => l.id === id);
      if (!target) {
        const error = 'Student leave application was not found.';
        pushToast('Action failed', error, 'error');
        return { ok: false, error };
      }

      if (target.status !== 'Pending with HOD') {
        const error =
          target.status === 'Pending with Class Advisor'
            ? 'This request must be verified and forwarded by the Class Advisor first.'
            : `Request is already ${target.status}. Duplicate processing is blocked.`;
        pushToast('Stage locked', error, 'info');
        return { ok: false, error };
      }

      if (session.role === 'hod' && target.department !== session.activeHodDepartment) {
        const error = `You can only approve requests from ${session.activeHodDepartment}.`;
        pushToast('Department restriction', error, 'error');
        return { ok: false, error };
      }

      const actorName =
        session.role === 'admin'
          ? 'Dr. M. J. Thompson (Admin)'
          : activeHod?.name ?? `HOD, ${session.activeHodDepartment}`;
      const actorId = session.role === 'admin' ? 'ADMIN' : activeHod?.facultyId ?? 'HOD';
      const reviewedDate = nowDateString();
      const reviewedTime = nowTimeString();
      const timestamp = `${reviewedDate} ${reviewedTime}`;
      const nextStatus: LeaveStatus = action === 'approve' ? 'Approved' : 'Rejected';
      if (action === 'reject' && !remarks.trim()) {
        const error = 'A rejection reason is required.';
        pushToast('Reason required', error, 'error');
        return { ok: false, error };
      }
      const finalRemarks =
        remarks.trim() || `${nextStatus} by ${actorName}.`;

      setData((prev) => ({
        ...prev,
        leaves: prev.leaves.map((l) => {
          if (l.id !== id || l.status !== 'Pending with HOD') return l;
          return {
            ...l,
            status: nextStatus,
            hodReviewedBy: actorName,
            hodReviewedById: actorId,
            hodReviewedDate: reviewedDate,
            hodReviewedTime: reviewedTime,
            hodRemarks: finalRemarks,
            reviewedBy: actorName,
            reviewedById: actorId,
            reviewedByRole: session.role,
            reviewedDate,
            remarks: finalRemarks,
            decisionHistory: [
              ...(l.decisionHistory ?? []),
              {
                status: nextStatus,
                actor: actorName,
                actorId,
                role: session.role,
                date: reviewedDate,
                timestamp,
                stage: 'HOD Final Decision',
                remarks: finalRemarks,
              },
            ],
          };
        }),
        notifications: prependNotification(prev, {
          title: `Student Leave ${nextStatus}`,
          message: `${target.applicationId} (${target.leaveType}) ${nextStatus.toLowerCase()} by ${actorName}.`,
          targetRoles: ['student', 'class_advisor', 'admin'],
          targetUserId: target.studentId,
          targetDepartment: target.department,
          targetClassKey: buildClassKey(target.department, target.year, target.section),
          route: '/student-dashboard',
          category: 'student_leave',
        }),
        activities: appendActivity(prev, {
          action: `${nextStatus} ${target.leaveType} for ${target.studentName}`,
          actor: actorName,
          target: target.applicationId,
          timestamp: 'Just now',
          category: 'leave',
        }),
      }));

      pushToast(
        `Application ${nextStatus.toLowerCase()}`,
        `${target.applicationId} final decision recorded by ${actorName}.`,
        nextStatus === 'Approved' ? 'success' : 'info'
      );
      return { ok: true };
    },
    [activeHod, appendActivity, data.leaves, prependNotification, pushToast, session.activeHodDepartment, session.role]
  );

  // Legacy helper preserved for existing quick-review components
  const updateLeaveStatus = useCallback(
    (
      id: string,
      status: 'Approved' | 'Rejected',
      remarks: string,
      _reviewedBy?: string
    ): LeaveDecisionResult => {
      if (session.role === 'student' || session.role === 'faculty') {
        const error = 'Unauthorized action. Students and regular staff cannot approve student leaves.';
        pushToast('Unauthorized action', error, 'error');
        return { ok: false, error };
      }
      const target = data.leaves.find((l) => l.id === id);
      if (!target) return { ok: false, error: 'Record not found.' };
      if (target.status === 'Approved' || target.status === 'Rejected') {
        const error = `Already ${target.status.toLowerCase()} by ${target.reviewedBy ?? 'a reviewer'}.`;
        pushToast('Decision locked', error, 'info');
        return { ok: false, error };
      }
      if (session.role === 'class_advisor') {
        return advisorReviewStudentLeave(id, status === 'Approved' ? 'forward' : 'reject', remarks);
      }
      if (session.role === 'hod') {
        return hodReviewStudentLeave(id, status === 'Approved' ? 'approve' : 'reject', remarks);
      }
      // Admin / Principal override for pending leaves
      const actorName = 'Dr. M. J. Thompson (Admin)';
      const reviewedDate = nowDateString();
      const reviewedTime = nowTimeString();
      const timestamp = `${reviewedDate} ${reviewedTime}`;
      if (status === 'Rejected' && !remarks.trim()) {
        const error = 'A rejection reason is required.';
        pushToast('Reason required', error, 'error');
        return { ok: false, error };
      }
      const cleanRemarks = remarks.trim() || `${status} by ${actorName}.`;

      setData((prev) => ({
        ...prev,
        leaves: prev.leaves.map((l) => {
          if (l.id !== id || l.status === 'Approved' || l.status === 'Rejected') return l;
          return {
            ...l,
            status,
            hodReviewedBy: actorName,
            hodReviewedById: 'ADMIN',
            hodReviewedDate: reviewedDate,
            hodReviewedTime: reviewedTime,
            hodRemarks: cleanRemarks,
            reviewedBy: actorName,
            reviewedById: 'ADMIN',
            reviewedByRole: session.role,
            reviewedDate,
            remarks: cleanRemarks,
            decisionHistory: [
              ...(l.decisionHistory ?? []),
              {
                status,
                actor: actorName,
                actorId: 'ADMIN',
                role: session.role,
                date: reviewedDate,
                timestamp,
                stage: 'Admin Final Decision',
                remarks: cleanRemarks,
              },
            ],
          };
        }),
        notifications: prependNotification(prev, {
          title: `Leave Application ${status}`,
          message: `${target.applicationId} ${status.toLowerCase()} by ${actorName}.`,
          targetRoles: ['student', 'class_advisor', 'admin'],
          targetUserId: target.studentId,
          targetDepartment: target.department,
          route: '/student-dashboard',
          category: 'student_leave',
        }),
        activities: appendActivity(prev, {
          action: `${status} ${target.leaveType} for ${target.studentName}`,
          actor: actorName,
          target: target.applicationId,
          timestamp: 'Just now',
          category: 'leave',
        }),
      }));
      pushToast(`Application ${status.toLowerCase()}`, `${target.applicationId} updated by ${actorName}.`, status === 'Approved' ? 'success' : 'info');
      return { ok: true };
    },
    [advisorReviewStudentLeave, appendActivity, data.leaves, hodReviewStudentLeave, prependNotification, pushToast, session.role]
  );

  const deleteLeave = useCallback(
    (id: string): boolean => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can delete leave records.', 'error');
        return false;
      }
      const target = data.leaves.find((l) => l.id === id);
      if (!target) return false;
      setData((prev) => ({
        ...prev,
        leaves: prev.leaves.filter((l) => l.id !== id),
        activities: appendActivity(prev, {
          action: `Deleted student leave record ${target.applicationId}`,
          actor: 'Admin Office',
          target: target.studentName,
          timestamp: 'Just now',
          category: 'leave',
        }),
      }));
      pushToast('Application removed', 'Student leave record deleted.', 'info');
      return true;
    },
    [appendActivity, data.leaves, pushToast, session.role]
  );

  // ---------------- STAFF LEAVE WORKFLOW ----------------
  const submitStaffLeave = useCallback(
    (
      payload: Omit<
        StaffLeaveApplication,
        'id' | 'applicationId' | 'status' | 'appliedDate' | 'appliedTime' | 'decisionHistory'
      >
    ): StaffLeaveApplication => {
      const id = makeId('slv');
      const applicationId = makeApplicationId(
        'SLV',
        new Set(data.staffLeaves.map((l) => l.applicationId))
      );
      const appliedDate = nowDateString();
      const appliedTime = nowTimeString();
      const timestamp = `${appliedDate} ${appliedTime}`;
      const record: StaffLeaveApplication = {
        id,
        applicationId,
        appliedDate,
        appliedTime,
        status: 'Pending with HOD',
        ...payload,
        decisionHistory: [
          {
            status: 'Submitted',
            actor: payload.staffName,
            actorId: payload.staffId,
            role: 'faculty',
            date: appliedDate,
            timestamp,
            stage: 'Staff Application Submitted',
            remarks: `Submitted ${payload.leaveType} (${payload.days}d) awaiting HOD verification.`,
          },
        ],
      };

      setData((prev) => ({
        ...prev,
        staffLeaves: [record, ...prev.staffLeaves],
        notifications: prependNotification(prev, {
          title: 'New Staff Leave Request',
          message: `${record.staffName} (${record.department}) submitted ${applicationId} (${record.leaveType}).`,
          targetRoles: ['hod', 'admin'],
          targetDepartment: record.department,
          route: '/hod-dashboard',
          category: 'staff_leave',
        }),
        activities: appendActivity(prev, {
          action: `Submitted Staff ${record.leaveType}`,
          actor: record.staffName,
          target: record.applicationId,
          timestamp: 'Just now',
          category: 'staff_leave',
        }),
      }));

      pushToast(
        'Staff leave submitted',
        `${applicationId} is now Pending with HOD (${record.department}).`
      );
      return record;
    },
    [appendActivity, data.staffLeaves, prependNotification, pushToast]
  );

  // Staff Stage 1: HOD Review -> Forward to Principal/Admin OR Reject
  const hodReviewStaffLeave = useCallback(
    (id: string, action: 'forward' | 'reject', remarks: string): LeaveDecisionResult => {
      if (session.role !== 'hod' && session.role !== 'admin') {
        const error = 'Only the Head of Department or an Admin can review staff leave requests at this stage.';
        pushToast('Unauthorized action', error, 'error');
        return { ok: false, error };
      }

      const target = data.staffLeaves.find((l) => l.id === id);
      if (!target) return { ok: false, error: 'Staff leave record not found.' };

      if (target.status !== 'Pending with HOD') {
        const error = `Request is currently "${target.status}". Duplicate processing is blocked.`;
        pushToast('Stage locked', error, 'info');
        return { ok: false, error };
      }

      if (session.role === 'hod' && target.department !== session.activeHodDepartment) {
        const error = `You can only verify staff leaves for ${session.activeHodDepartment}.`;
        pushToast('Department restriction', error, 'error');
        return { ok: false, error };
      }

      const trimmed = remarks.trim();
      if (action === 'reject' && trimmed.length < 3) {
        const error = 'Please enter a mandatory rejection reason.';
        pushToast('Reason required', error, 'error');
        return { ok: false, error };
      }

      const actorName =
        session.role === 'admin'
          ? 'Dr. M. J. Thompson (Admin)'
          : activeHod?.name ?? `HOD, ${session.activeHodDepartment}`;
      const actorId = session.role === 'admin' ? 'ADMIN' : activeHod?.facultyId ?? 'HOD';
      const reviewedDate = nowDateString();
      const reviewedTime = nowTimeString();
      const timestamp = `${reviewedDate} ${reviewedTime}`;
      const nextStatus = action === 'forward' ? 'Pending with Principal/Admin' : 'Rejected';
      const finalRemarks =
        trimmed || `Verified by ${actorName} and forwarded to Principal/Admin.`;

      setData((prev) => ({
        ...prev,
        staffLeaves: prev.staffLeaves.map((l) => {
          if (l.id !== id || l.status !== 'Pending with HOD') return l;
          return {
            ...l,
            status: nextStatus,
            hodReviewedBy: actorName,
            hodReviewedById: actorId,
            hodReviewedDate: reviewedDate,
            hodReviewedTime: reviewedTime,
            hodRemarks: finalRemarks,
            reviewedBy: actorName,
            reviewedById: actorId,
            reviewedByRole: session.role,
            reviewedDate,
            remarks: finalRemarks,
            decisionHistory: [
              ...(l.decisionHistory ?? []),
              {
                status: nextStatus,
                actor: actorName,
                actorId,
                role: session.role,
                date: reviewedDate,
                timestamp,
                stage: action === 'forward' ? 'HOD Verification' : 'HOD Rejection',
                remarks: finalRemarks,
              },
            ],
          };
        }),
        notifications: prependNotification(
          prev,
          action === 'forward'
            ? {
                title: 'Staff Leave Forwarded to Principal',
                message: `${target.staffName} (${target.applicationId}) verified by ${actorName} for final approval.`,
                targetRoles: ['principal', 'admin'],
                route: '/principal-dashboard',
                category: 'staff_leave',
              }
            : {
                title: 'Staff Leave Rejected',
                message: `${target.applicationId} rejected by ${actorName}: ${finalRemarks}`,
                targetRoles: ['faculty', 'class_advisor', 'admin'],
                targetUserId: target.staffId,
                targetDepartment: target.department,
                route: '/staff-leaves',
                category: 'staff_leave',
              }
        ),
        activities: appendActivity(prev, {
          action:
            action === 'forward'
              ? `Forwarded staff leave (${target.staffName}) to Principal`
              : `Rejected staff leave (${target.staffName})`,
          actor: actorName,
          target: target.applicationId,
          timestamp: 'Just now',
          category: 'staff_leave',
        }),
      }));

      pushToast(
        action === 'forward' ? 'Forwarded to Principal/Admin' : 'Staff leave rejected',
        action === 'forward'
          ? `${target.applicationId} is now Pending with Principal/Admin.`
          : `${target.applicationId} rejected with remarks.`,
        action === 'forward' ? 'success' : 'info'
      );
      return { ok: true };
    },
    [activeHod, appendActivity, data.staffLeaves, prependNotification, pushToast, session.activeHodDepartment, session.role]
  );

  // Staff Stage 2: Principal / Admin Final Decision -> Approve OR Reject
  const principalReviewStaffLeave = useCallback(
    (id: string, action: 'approve' | 'reject', remarks: string): LeaveDecisionResult => {
      if (session.role !== 'principal' && session.role !== 'admin') {
        const error = 'Only the Principal or an Administrator can give final staff leave approval.';
        pushToast('Unauthorized action', error, 'error');
        return { ok: false, error };
      }

      const target = data.staffLeaves.find((l) => l.id === id);
      if (!target) return { ok: false, error: 'Staff leave record not found.' };

      if (target.status !== 'Pending with Principal/Admin') {
        const error =
          target.status === 'Pending with HOD'
            ? 'This staff leave must be verified and forwarded by the HOD first.'
            : `Request is already ${target.status}. Duplicate processing is blocked.`;
        pushToast('Stage locked', error, 'info');
        return { ok: false, error };
      }

      const principalMember = data.faculty.find((f) =>
        f.designation.toLowerCase().includes('principal')
      );
      const actorName =
        session.role === 'principal'
          ? principalMember?.name ?? 'Principal'
          : 'Dr. M. J. Thompson (Admin)';
      const actorId = session.role === 'principal' ? (principalMember?.facultyId ?? 'PRINCIPAL') : 'ADMIN';
      const reviewedDate = nowDateString();
      const reviewedTime = nowTimeString();
      const timestamp = `${reviewedDate} ${reviewedTime}`;
      const nextStatus = action === 'approve' ? 'Approved' : 'Rejected';
      if (action === 'reject' && !remarks.trim()) {
        const error = 'A rejection reason is required.';
        pushToast('Reason required', error, 'error');
        return { ok: false, error };
      }
      const finalRemarks = remarks.trim() || `${nextStatus} by ${actorName}.`;

      setData((prev) => ({
        ...prev,
        staffLeaves: prev.staffLeaves.map((l) => {
          if (l.id !== id || l.status !== 'Pending with Principal/Admin') return l;
          return {
            ...l,
            status: nextStatus,
            principalReviewedBy: actorName,
            principalReviewedById: actorId,
            principalReviewedDate: reviewedDate,
            principalReviewedTime: reviewedTime,
            principalRemarks: finalRemarks,
            reviewedBy: actorName,
            reviewedById: actorId,
            reviewedByRole: session.role,
            reviewedDate,
            remarks: finalRemarks,
            decisionHistory: [
              ...(l.decisionHistory ?? []),
              {
                status: nextStatus,
                actor: actorName,
                actorId,
                role: session.role,
                date: reviewedDate,
                timestamp,
                stage: 'Principal / Admin Final Decision',
                remarks: finalRemarks,
              },
            ],
          };
        }),
        notifications: prependNotification(prev, {
          title: `Staff Leave ${nextStatus}`,
          message: `${target.applicationId} (${target.leaveType}) ${nextStatus.toLowerCase()} by ${actorName}.`,
          targetRoles: ['faculty', 'class_advisor', 'hod', 'admin'],
          targetUserId: target.staffId,
          targetDepartment: target.department,
          route: '/staff-leaves',
          category: 'staff_leave',
        }),
        activities: appendActivity(prev, {
          action: `${nextStatus} staff leave for ${target.staffName}`,
          actor: actorName,
          target: target.applicationId,
          timestamp: 'Just now',
          category: 'staff_leave',
        }),
      }));

      pushToast(
        `Staff leave ${nextStatus.toLowerCase()}`,
        `${target.applicationId} final decision recorded by ${actorName}.`,
        nextStatus === 'Approved' ? 'success' : 'info'
      );
      return { ok: true };
    },
    [appendActivity, data.faculty, data.staffLeaves, prependNotification, pushToast, session.role]
  );

  const deleteStaffLeave = useCallback(
    (id: string): boolean => {
      if (session.role !== 'admin') {
        pushToast('Unauthorized action', 'Only administrators can delete staff leave records.', 'error');
        return false;
      }
      setData((prev) => {
        const target = prev.staffLeaves.find((l) => l.id === id);
        return {
          ...prev,
          staffLeaves: prev.staffLeaves.filter((l) => l.id !== id),
          activities: target
            ? appendActivity(prev, {
                action: `Deleted staff leave ${target.applicationId}`,
                actor: 'Admin Office',
                target: target.staffName,
                timestamp: 'Just now',
                category: 'staff_leave',
              })
            : prev.activities,
        };
      });
      pushToast('Staff leave removed', 'Record deleted from local storage.', 'info');
      return true;
    },
    [appendActivity, pushToast, session.role]
  );

  // Notifications filtered for current role / user / assigned classes / department
  const visibleNotifications = useMemo(() => {
    const advisorKeys =
      session.role === 'class_advisor' && activeFaculty
        ? new Set(
            data.classAdvisors
              .filter((a) => a.advisorFacultyId === activeFaculty.facultyId)
              .map((a) => buildClassKey(a.department, a.year, a.section))
          )
        : null;

    return data.notifications.filter((n) => {
      if (session.role === 'admin') return true;
      if (!n.targetRoles.includes(session.role)) return false;
      if (session.role === 'student') {
        return Boolean(activeStudent) && n.targetUserId === activeStudent?.studentId;
      }
      if (session.role === 'class_advisor') {
        if (n.targetClassKey) return Boolean(advisorKeys?.has(n.targetClassKey));
        if (n.targetUserId) return n.targetUserId === activeFaculty?.facultyId;
        return false;
      }
      if (session.role === 'faculty') {
        return Boolean(activeFaculty) && (!n.targetUserId || n.targetUserId === activeFaculty?.facultyId);
      }
      if (session.role === 'hod') {
        return !n.targetDepartment || n.targetDepartment === session.activeHodDepartment;
      }
      if (session.role === 'principal') {
        return !n.targetUserId || n.targetUserId === activeFaculty?.facultyId || n.targetUserId === 'ADMIN';
      }
      return true;
    });
  }, [activeFaculty, activeStudent, data.classAdvisors, data.notifications, session.activeHodDepartment, session.role]);

  const unreadNotificationCount = useMemo(
    () => visibleNotifications.filter((n) => !n.read).length,
    [visibleNotifications]
  );

  const markNotificationRead = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    const visibleIds = new Set(visibleNotifications.map((n) => n.id));
    setData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        visibleIds.has(n.id) ? { ...n, read: true } : n
      ),
    }));
  }, [visibleNotifications]);

  const saveContactMessage = useCallback(
    (msg: Omit<ContactMessage, 'id' | 'createdAt'>) => {
      const entry: ContactMessage = {
        id: `msg-${Date.now()}`,
        createdAt: new Date().toISOString(),
        ...msg,
      };
      setData((prev) => ({
        ...prev,
        messages: [entry, ...prev.messages],
        activities: appendActivity(prev, {
          action: `Saved contact inquiry: ${msg.subject}`,
          actor: msg.name,
          target: 'Contact Form',
          timestamp: 'Just now',
          category: 'contact',
        }),
      }));
      pushToast(
        'Inquiry saved locally',
        'Demo mode: message stored in browser localStorage. Use WhatsApp for direct contact.',
        'info'
      );
    },
    [appendActivity, pushToast]
  );

  const resetDemoData = useCallback(() => {
    setData(INITIAL_CAMPUS_DATA);
    pushToast('Demo data restored', 'All sample students, staff, assignments, and leaves have been reset.', 'info');
  }, [pushToast]);

  const value = useMemo<CampusContextValue>(
    () => ({
      data,
      theme,
      session,
      activeFaculty,
      activeStudent,
      activeHod,
      primaryHex: primaryPreset.hex,
      secondaryHex: secondaryPreset.hex,
      route,
      navigate,
      setRole,
      setActiveFacultyId,
      setActiveStudentId,
      setActiveHodDepartment,
      setThemeMode: (mode) => setTheme((prev) => ({ ...prev, mode })),
      toggleThemeMode: () => setTheme((prev) => ({ ...prev, mode: prev.mode === 'dark' ? 'light' : 'dark' })),
      setPrimaryColor: (primaryId) => setTheme((prev) => ({ ...prev, primaryId })),
      setSecondaryColor: (secondaryId) => setTheme((prev) => ({ ...prev, secondaryId })),
      addStudent,
      updateStudent,
      deleteStudent,
      addFaculty,
      updateFaculty,
      deleteFaculty,
      assignClassAdvisor,
      removeClassAdvisor,
      getAdvisorForClass,
      getAssignedClasses,
      submitLeave,
      advisorReviewStudentLeave,
      hodReviewStudentLeave,
      updateLeaveStatus,
      deleteLeave,
      submitStaffLeave,
      hodReviewStaffLeave,
      principalReviewStaffLeave,
      deleteStaffLeave,
      visibleNotifications,
      unreadNotificationCount,
      markNotificationRead,
      markAllNotificationsRead,
      saveContactMessage,
      resetDemoData,
      toasts,
      pushToast,
      dismissToast,
    }),
    [
      data,
      theme,
      session,
      activeFaculty,
      activeStudent,
      activeHod,
      primaryPreset.hex,
      secondaryPreset.hex,
      route,
      navigate,
      setRole,
      setActiveFacultyId,
      setActiveStudentId,
      setActiveHodDepartment,
      addStudent,
      updateStudent,
      deleteStudent,
      addFaculty,
      updateFaculty,
      deleteFaculty,
      assignClassAdvisor,
      removeClassAdvisor,
      getAdvisorForClass,
      getAssignedClasses,
      submitLeave,
      advisorReviewStudentLeave,
      hodReviewStudentLeave,
      updateLeaveStatus,
      deleteLeave,
      submitStaffLeave,
      hodReviewStaffLeave,
      principalReviewStaffLeave,
      deleteStaffLeave,
      visibleNotifications,
      unreadNotificationCount,
      markNotificationRead,
      markAllNotificationsRead,
      saveContactMessage,
      resetDemoData,
      toasts,
      pushToast,
      dismissToast,
    ]
  );

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>;
}

export function useCampus(): CampusContextValue {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
