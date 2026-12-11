// 作品集数据。板块 → 点击展开作品详情（src/content/works/<slug>.md）。
// 纯数据驱动：增删板块 / 作品只改本文件，Works.tsx 仅负责渲染。
//
// 板块字段：
//   id        唯一标识
//   no        编号 '01'…
//   title     板块标题
//   tagline   索引行右侧一句话
//   items[]   扁平作品列表：{ name, meta?, tags?, link?, slug? }
//             点击 item 弹出全屏详情；banner / 简介等写在对应 md 里
//   groups[]  分组作品（与 items 二选一）：{ heading, items: string[] }
//   awards[]  奖项 chip（可选）
//   footer    底部技术/备注一行（可选）

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
}

export interface WorkGroup {
  heading: string
  items: string[]
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items?: WorkListItem[]
  groups?: WorkGroup[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  closeLabel: string
  openLabel: string
  hint: string
  awardsLabel: string
  visitLabel: string
  detailPlaceholder: string
  phImageLabel: string
  phButtonLabel: string
  countLabel: (n: number) => string
  sections: WorkSection[]
}

export const WORKS: WorksLang = {
  title: 'Works',
  closeLabel: 'Back',
  openLabel: 'Explore',
  hint: 'Keep scrolling',
  awardsLabel: 'Highlights',
  visitLabel: 'View on GitHub',
  detailPlaceholder: 'Your work description',
  phImageLabel: 'Image / Video',
  phButtonLabel: 'Link button',
  countLabel: (n) => `${n} works`,
  sections: [
    {
      id: 'ai',
      no: '01',
      title: 'AI Application',
      tagline: 'Support & booking automation',
      items: [
        {
          name: 'AI Support & Booking Agent',
          meta: 'AI Agent · Automation',
          tags: ['AI Agents', 'Scheduling', '24/7'],
          link: 'https://github.com/abdiigashahun/ai-support-booking-agent',
          slug: 'ai-support-booking-agent',
        },
      ],
      footer: 'Tech: AI agents · automation · scheduling · 24/7 support',
    },
    {
      id: 'saas',
      no: '02',
      title: 'SaaS Platform',
      tagline: 'AI-powered learning',
      items: [
        {
          name: 'Converso: AI Powered Learning Platform',
          meta: 'SaaS · Voice AI',
          tags: ['Next.js', 'Supabase', 'Stripe', 'Vapi'],
          link: 'https://github.com/abdiigashahun/LMS-Saas',
          slug: 'converso',
        },
      ],
      footer: 'Tech: voice AI tutors · real-time sessions · smart search · Clerk + Stripe',
    },
    {
      id: 'ecommerce',
      no: '03',
      title: 'E-commerce',
      tagline: 'Full-stack online store',
      items: [
        {
          name: 'Ecommerce Web App (MERN)',
          meta: 'MERN Stack',
          tags: ['MongoDB', 'Express', 'React', 'Node.js'],
          link: 'https://github.com/abdiigashahun/Ninja-Frontend',
          slug: 'ecommerce-mern',
        },
      ],
      footer: 'Tech: MongoDB · Express · React · Node.js',
    },
  ],
}

// 板块配图（横向画廊每张卡片左侧的整高封面）。放到 public/works/covers/ 下。
// 缺图时左栏用大编号渐变占位，放入图片后自动点亮。
export const SECTION_COVERS: Record<string, string> = {
  ai: `${import.meta.env.BASE_URL}works/covers/01-ai-support-booking-agent.png`,
  saas: `${import.meta.env.BASE_URL}works/covers/02-converso.png`,
  ecommerce: `${import.meta.env.BASE_URL}works/covers/03-ecommerce.webp`,
}

// 把 public/ 下的文件解析为带 BASE_URL 的相对路径（子目录部署时依然可用）
export function assetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}

// 统计一个板块的作品数（items 或 groups 求和），用于索引行 hover 显示
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
