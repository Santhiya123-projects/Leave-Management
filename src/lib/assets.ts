import heroCampusRoyal from '../assets/images/hero_campus_royal_1798177888172.jpg';
import campusHero from '../assets/images/campus_hero_1798175644772.jpg';
import classroomModern from '../assets/images/classroom_modern_1798177887007.jpg';
import studentsPortrait from '../assets/images/students_portrait_1798177887439.jpg';
import facultySeminarImage from '../assets/images/faculty_seminar_1798177888715.jpg';
import studentActivities from '../assets/images/student_activities_1798177890576.jpg';
import campusExteriorContact from '../assets/images/campus_exterior_contact_1798177889507.jpg';
import campusLibrary from '../assets/images/campus_library_1798175646069.jpg';
import campusLab from '../assets/images/campus_lab_1798175646138.jpg';
import campusQuad from '../assets/images/campus_quad_1798175646437.jpg';
import principalPortrait from '../assets/images/principal_portrait_1798175644757.jpg';
import campusEvent from '../assets/images/campus_event_1798175646218.jpg';

// Static imports let Vite hash and resolve image URLs relative to the deploy
// base path, so every image works on GitHub Pages subpaths as well as locally.
export const CAMPUS_IMAGES = {
  hero: heroCampusRoyal,
  heroDay: campusHero,
  classroom: classroomModern,
  students: studentsPortrait,
  facultySeminar: facultySeminarImage,
  activities: studentActivities,
  contactExterior: campusExteriorContact,
  library: campusLibrary,
  lab: campusLab,
  quad: campusQuad,
  principal: principalPortrait,
  event: campusEvent,
} as const;

export const GALLERY_ITEMS = [
  {
    src: CAMPUS_IMAGES.hero,
    title: 'Reflecting Pool & Academic Wings',
    category: 'Campus Architecture',
    caption: 'Illuminated glass pavilions reflected across the central promenade at twilight.',
  },
  {
    src: CAMPUS_IMAGES.classroom,
    title: 'Interactive Smart Lecture Studio',
    category: 'Classrooms',
    caption: 'Tiered collaborative lecture halls designed for engineering and management cohorts.',
  },
  {
    src: CAMPUS_IMAGES.students,
    title: 'Collaborative Student Commons',
    category: 'Student Life',
    caption: 'Diverse student groups working together on research projects across the terrace.',
  },
  {
    src: CAMPUS_IMAGES.facultySeminar,
    title: 'Faculty Seminar & Research Suite',
    category: 'Faculty',
    caption: 'Department advisors reviewing academic proposals and student mentorship plans.',
  },
  {
    src: CAMPUS_IMAGES.library,
    title: 'Central Reading Hall',
    category: 'Library',
    caption: 'Three-level timber library supporting 900 seated scholars and digital archives.',
  },
  {
    src: CAMPUS_IMAGES.activities,
    title: 'Annual Innovation & Cultural Expo',
    category: 'Campus Events',
    caption: 'Student-led robotics prototypes, design showcases, and community clubs on the quad.',
  },
] as const;

const AVATAR_TONES = [
  'bg-gradient-to-br from-[#172B75] to-[#4169E1] text-white',
  'bg-gradient-to-br from-[#6639C6] to-[#8755E8] text-white',
  'bg-gradient-to-br from-[#0F766E] to-[#12B8A6] text-white',
  'bg-gradient-to-br from-[#0284C7] to-[#20C9E8] text-white',
  'bg-gradient-to-br from-[#4338CA] to-[#8755E8] text-white',
  'bg-gradient-to-br from-[#172B75] to-[#6639C6] text-white',
] as const;

export function getInitials(name: string): string {
  const parts = name
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'SC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}
