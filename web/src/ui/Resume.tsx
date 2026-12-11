import { motion } from 'framer-motion'
import { SOCIAL_ICONS } from './SocialIcons'
import { FOCUS_POINTS } from '../data/focusPoints'

const SOCIAL_LINKS = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/abdiigashahun' },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/in/abdi-gashahun-915a27406' },
  { id: 'upwork', label: 'Upwork', href: 'https://www.upwork.com/freelancers/~011732724bf6d1d427' },
  { id: 'telegram', label: 'Telegram', href: 'https://t.me/abdi_mik' },
  { id: 'instagram', label: 'Instagram', href: 'https://instagram.com/abdi_mik' },
  { id: 'email', label: 'Email', href: 'mailto:abdigashahun0@gmail.com' },
] as const

interface ResumeEntry {
  period: string
  place: string
  role?: string
  points?: string[]
  groups?: ResumeGroup[]
}
interface ResumeGroup {
  heading?: string
  sub?: string
  items?: string[]
  links?: readonly { id: string; label: string; href: string }[]
}

const RESUME = {
  title: 'Résumé',
  entries: [
    {
      period: '2026',
      place: 'Adama Science and Technology University',
      role: 'B.S. in Software Engineering',
    },
    {
      period: 'Feb 2025 – Mar 2025',
      place: 'Ethiopia Innovation and Technology Bureau',
      role: 'Full Stack Developer Intern',
      points: [
        'Built the Server Monitor Web Console, an operator-facing React single-page app connected to the Server Monitor backend API.',
        'The console shows server health, alerts, backups, thresholds, reports, users and audit logs.',
      ],
    },
    {
      period: 'Feb 2026 – Mar 2026',
      place: 'Ministry of Innovation and Technology of Ethiopia',
      role: 'Full Stack Developer Intern',
      points: [
        'Developed Knect, a student collaboration platform connecting verified university students to share resources, collaborate on projects and follow events.',
        'Next.js, Tailwind, Prisma and PostgreSQL, with secure auth, file sharing via AWS S3 and real-time communication.',
      ],
    },
    {
      period: '2026 – Now',
      place: 'AI-Powered Projects',
      groups: [
        {
          heading: 'Products',
          sub: 'Full stack · Voice AI · RAG',
          items: [
            'AI Support & Booking Agent',
            'Converso — AI learning platform',
            'MERN e-commerce',
            'Knect - Student Collaboration Platform',
            'Resume Analyzer',
            'Free UI Component',
            'Django AI Agent',
            'Java Group Chat',
          ],
        },
        {
          heading: 'More on GitHub',
          sub: 'Visit my GitHub for more projects',
          links: [{ id: 'github', label: 'GitHub', href: 'https://github.com/abdiigashahun' }],
        },
      ],
    },
    {
      period: '2026 – Now',
      place: 'Full Stack Developer',
      groups: [
        {
          heading: 'Open to work',
          sub: 'Addis Ababa · Remote',
          links: SOCIAL_LINKS,
        },
      ],
    },
  ],
}

const SKILLS = [
  { label: 'Frontend', items: ['React', 'Next.js', 'Vue.js', 'AngularJS', 'Tailwind CSS', 'shadcn/ui'] },
  { label: 'Backend', items: ['Node.js', 'Express', 'NestJS', 'Django', 'FastAPI', 'Java'] },
  { label: 'Databases & Cloud', items: ['MongoDB', 'PostgreSQL', 'Prisma', 'Supabase', 'Neon', 'AWS S3'] },
  { label: 'Tools & Services', items: ['Git', 'Docker', 'Clerk', 'Stripe'] },
  { label: 'AI', items: ['AI Agents', 'AI Automation', 'RAG'] },
]

const LANGUAGES = ['English', 'Amharic', 'Afaan Oromo']

// 履历条目依次对应 glb 里的聚焦锚点（相机停靠点），顺序须与 entries 一致。
// 名单是唯一真源，见 data/focusPoints.ts（Scene.tsx 也从那里取）。
const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Group({ group }: { group: ResumeGroup }) {
  return (
    <motion.div className="tl-group" variants={itemV}>
      <div className="tl-group-head">
        <span>{group.heading}</span>
        {group.sub && <span className="tl-group-sub">{group.sub}</span>}
      </div>
      {group.items && (
        <ul className="tl-points">
          {group.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
      {group.links && (
        <div className="tl-logos">
          {group.links.map((l) => {
            const Icon = SOCIAL_ICONS[l.id as keyof typeof SOCIAL_ICONS]
            return (
              <a
                key={l.id}
                className="tl-logo"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                title={l.label}
              >
                <Icon />
              </a>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      {/* tl-body 包住文字内容（点保持在外做时间轴标记）：移动端可给它加卡片衬底，
          且它紧贴内容高度，不含 tl-entry 用于排布的大 padding。 */}
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.groups && entry.groups.map((g, i) => <Group key={i} group={g} />)}
      </div>
    </motion.div>
  )
}

function Skills() {
  return (
    <div className="resume-skills">
      <h3 className="resume-subtitle">Skills</h3>
      <div className="skill-grid">
        {SKILLS.map((group) => (
          <div className="skill-group" key={group.label}>
            <span className="skill-label">{group.label}</span>
            <ul className="skill-tags">
              {group.items.map((item) => (
                <li className="skill-chip" key={item}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="resume-langs">
        <span className="skill-label">Languages</span>
        {LANGUAGES.join(' · ')}
      </p>
    </div>
  )
}

function Socials() {
  return (
    <div className="resume-socials">
      <span className="resume-subtitle">Connect</span>
      <div className="resume-social-links">
        {SOCIAL_LINKS.map((link) => {
          const Icon = SOCIAL_ICONS[link.id]
          return (
            <a
              key={link.id}
              className="tl-logo"
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              title={link.label}
            >
              <Icon />
            </a>
          )
        })}
      </div>
    </div>
  )
}

export default function Resume() {
  const data = RESUME
  return (
    <section className="resume" id="resume">
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {data.title}
      </motion.h2>
      <div className="timeline">
        {data.entries.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
      <div className="resume-extra">
        <Skills />
        <Socials />
      </div>
    </section>
  )
}
