import { ArrowRight, BookOpen, Cpu, Landmark, Users } from 'lucide-react';
import { CAMPUS_IMAGES } from '@/src/lib/assets';
import { CAMPUS_ACHIEVEMENTS } from '@/src/data/seedData';
import { COLLEGE_CONTACT } from '@/src/lib/exportUtils';
import { useCampus } from '@/src/lib/store';
import { SmartImage } from '@/src/components/ui/SmartImage';
import { ScrollReveal } from '@/src/components/ui/ScrollReveal';

export function AboutPage() {
  const { data, navigate } = useCampus();

  return (
    <div>
      {/* Page Hero */}
      <section className="relative bg-[#172B75] text-white py-20 lg:py-24 overflow-hidden">
        <SmartImage
          src={CAMPUS_IMAGES.facultySeminar}
          alt="Faculty and researchers in modern university seminar suite"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
          eager
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0d1642]/92 via-[#172b75]/78 to-[#6639c6]/45"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-up">
          <p className="font-outfit text-xs font-semibold text-[#20C9E8] mb-3 tracking-wide">
            About {COLLEGE_CONTACT.institution}
          </p>
          <h1 className="font-outfit font-bold text-4xl sm:text-5xl tracking-tight max-w-2xl text-balance">
            Academic excellence paired with thoughtful campus care.
          </h1>
          <p className="mt-4 text-base text-indigo-100 max-w-xl leading-relaxed">
            Established in 1998, our campus unites {data.departments.length} academic departments,
            modern research labs, and seamless digital administration.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="rounded-3xl bg-gradient-royal-card text-white p-8 shadow-[0_20px_40px_-20px_rgba(23,43,117,0.55)]">
              <p className="font-outfit text-xs font-semibold text-[#20C9E8] mb-2">Our Mission</p>
              <h2 className="font-display font-bold text-2xl">
                Clear, equitable processes for every student.
              </h2>
              <p className="mt-3 text-sm text-indigo-100 leading-relaxed">
                We remove administrative friction from student life by maintaining open communication
                between learners, faculty advisors, and guardians—grounded in timely records and
                academic integrity.
              </p>
            </div>
            <div className="rounded-3xl bg-gradient-violet-card text-white p-8 shadow-[0_20px_40px_-20px_rgba(102,57,198,0.55)]">
              <p className="font-outfit text-xs font-semibold text-teal-200 mb-2">Our Vision</p>
              <h2 className="font-display font-bold text-2xl">
                A paperless, human-centered university community.
              </h2>
              <p className="mt-3 text-sm text-purple-100 leading-relaxed">
                By pairing inspiring campus spaces with dependable digital tools, we prepare
                graduates who lead engineering, commerce, and management teams with clarity and
                responsibility.
              </p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Principal's Message */}
      <section className="bg-lavender-wash border-y border-[#6639C6]/10 dark:border-slate-800">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-5">
                <div className="aspect-[3/4] max-w-sm mx-auto rounded-3xl overflow-hidden shadow-[0_24px_48px_-22px_rgba(23,43,117,0.45)] border-4 border-white dark:border-slate-800">
                  <SmartImage
                    src={CAMPUS_IMAGES.principal}
                    alt="Dr. M. J. Thompson, Principal"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
              <div className="lg:col-span-7">
                <p className="font-outfit text-xs font-semibold text-[#6639C6] dark:text-[#a78bfa] mb-2">
                  Message from the Principal
                </p>
                <h2 className="font-display font-bold text-3xl text-[#172B75] dark:text-white tracking-tight">
                  Dr. M. J. Thompson
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Principal &amp; Professor of Computer Science · Since 2006
                </p>
                <blockquote className="mt-6 space-y-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  <p>
                    “Good academic administration stays out of the way of learning. When a student is
                    recovering from an illness or traveling to represent our college at a symposium,
                    they should not have to spend a week gathering ink signatures.”
                  </p>
                  <p>
                    “SmartCampus reflects our commitment to clarity, respect for students’ time, and
                    consistent record-keeping across every department. I encourage faculty and
                    learners to make full use of the portal throughout the academic year.”
                  </p>
                </blockquote>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/departments')}
                    className="sc-btn sc-btn-primary px-5 py-3 rounded-xl text-sm"
                  >
                    Explore Departments
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/faculty')}
                    className="sc-btn sc-btn-secondary px-5 py-3 rounded-xl text-sm"
                  >
                    Meet the Faculty
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Achievements */}
      <ScrollReveal>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-xl mb-12">
            <p className="font-outfit text-xs font-semibold text-[#4169E1] mb-2">Milestones</p>
            <h2 className="font-display font-bold text-3xl text-[#172B75] dark:text-white tracking-tight">
              Institutional achievements
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CAMPUS_ACHIEVEMENTS.map((item, idx) => (
              <div key={item.year} className="sc-card sc-card-hover p-6">
                <span
                  className={`inline-block font-outfit font-bold text-lg ${
                    idx % 2 === 0 ? 'text-[#4169E1]' : 'text-[#6639C6] dark:text-[#a78bfa]'
                  }`}
                >
                  {item.year}
                </span>
                <h3 className="mt-2 font-display font-semibold text-base text-[#172B75] dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Facilities & Activities */}
      <section className="bg-white dark:bg-[#0d142d] border-t border-[#172B75]/10 dark:border-slate-800">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="max-w-xl mb-12">
              <p className="font-outfit text-xs font-semibold text-[#12B8A6] mb-2">Campus Life</p>
              <h2 className="font-display font-bold text-3xl text-[#172B75] dark:text-white tracking-tight">
                Facilities and student activities
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  icon: BookOpen,
                  title: 'Central Reading Hall',
                  desc: 'Three sunlit floors with 900 reading seats, quiet thesis carrels, and access to IEEE, ACM, and commerce journal archives.',
                  img: CAMPUS_IMAGES.library,
                },
                {
                  icon: Cpu,
                  title: 'Computing & Robotics Labs',
                  desc: 'Modern workstations for distributed systems, embedded microcontrollers, VLSI simulation, and collaborative hackathon prep.',
                  img: CAMPUS_IMAGES.lab,
                },
                {
                  icon: Landmark,
                  title: 'Founders Auditorium',
                  desc: 'Acoustic tiered hall hosting annual convocations, national technical symposiums, guest lectures, and cultural showcases.',
                  img: CAMPUS_IMAGES.event,
                },
                {
                  icon: Users,
                  title: 'Annual Innovation Expo',
                  desc: 'Over 24 student-run clubs spanning robotics, coding, debate, sustainable design, arts, athletics, and community outreach.',
                  img: CAMPUS_IMAGES.activities,
                },
              ].map((facility) => {
                const Icon = facility.icon;
                return (
                  <article key={facility.title} className="sc-card sc-card-hover overflow-hidden">
                    <div className="aspect-[16/9] overflow-hidden">
                      <SmartImage
                        src={facility.img}
                        alt={facility.title}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 text-[#4169E1] mb-2">
                        <Icon className="w-4 h-4" />
                        <span className="text-xs font-semibold">Campus Facility</span>
                      </div>
                      <h3 className="font-display font-semibold text-lg text-[#172B75] dark:text-white">
                        {facility.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {facility.desc}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
