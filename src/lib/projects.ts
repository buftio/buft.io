type Fields = {
  id: string
  slug: string
  name: string
  field: string
  role: string
  period: string
  title: string
  action: string
  summary: string
  story: string
  details: readonly string[]
  color: string
  logo?: string
  mark?: string
  url?: string
}

const list = [
  {
    id: 'glite',
    slug: 'glite2025',
    name: 'Glite',
    field: 'AI × language',
    role: 'Lead full-stack engineer',
    period: 'From 2025',
    title: 'AI English tutor',
    action: 'Try ordering dessert',
    summary:
      'I led three developers building voice lessons, a picture test and feedback on pronunciation.',
    story:
      'I led full-stack development at Glite, building the Image Test, voice agent pipeline, and speech evaluation, and scaling acquisition tests.',
    details: [
      'Led three developers building voice lessons, a picture test and pronunciation feedback.',
      'Ran PostHog experiments and scaled acquisition tests to hundreds of thousands of users a month.',
    ],
    color: '#c5edb6',
    logo: '/logos/glite.svg',
    url: 'https://glite.ai',
  },
  {
    id: 'quantori',
    slug: 'quantori2024',
    name: 'Quantori',
    field: 'Science × collaboration',
    role: 'Staff software engineer',
    period: '2024–2025',
    title: 'A shared lab',
    action: 'Open the lab',
    summary:
      'I turned a prototype into a workspace that more than 70 researchers used together.',
    story:
      'I built a docking agent for supercomputers and turned a prototype into a shared workspace for 70+ researchers. I also worked on software for preclinical studies and a data platform for AstraZeneca.',
    details: [
      'Turned a prototype into a shared workspace used by 70+ researchers.',
      'Built an agent that ran molecular docking jobs on supercomputers.',
    ],
    color: '#98bbf2',
    logo: '/logos/quantori.webp',
    url: 'https://quantori.com',
  },
  {
    id: 'yandex',
    slug: 'yandex2023',
    name: 'Yandex',
    field: 'Hiring × workflow',
    role: 'Senior full-stack engineer',
    period: '2023–2024',
    title: 'The hiring desk',
    action: 'Take a seat',
    summary:
      'I worked on the tools recruiters used to post jobs, find people and make offers.',
    story:
      'I built tools for recruiters to post jobs, filter applications and follow each candidate from the first interview to an offer.',
    details: [
      'Made it easier for recruiters to publish jobs, filter candidates and track each application through to an offer.',
    ],
    color: '#ffd45b',
    url: 'https://yandex.com',
  },
  {
    id: 'akts',
    slug: 'akts2022',
    name: 'AKTS',
    field: 'Manufacturing × software',
    role: 'Staff software engineer',
    period: '2022–2023',
    title: 'The cost of a carpet',
    action: 'Weave a rug',
    summary:
      'I replaced a factory’s spreadsheets with software that checked invoices and calculated costs.',
    story:
      'I built the backend and frontend from scratch for AKTS, a carpet factory, turning its daily paperwork into software.',
    details: [
      'Led backend development for a carpet factory and shipped the first version in a month.',
      'Automated invoice checks and moved cost calculations out of spreadsheets.',
    ],
    color: '#e8a7ca',
  },
  {
    id: 'marketdata',
    slug: 'marketdata2022',
    name: 'MarketData',
    field: 'Commerce × clarity',
    role: 'Technical lead & consultant',
    period: '2022',
    title: 'Inside a marketplace',
    action: 'Explore the port',
    summary:
      'I audited an analytics product and helped the team see where it broke and what to fix first.',
    story:
      'I audited a marketplace analytics service, ranked the fixes and set up shared monitoring and logs so the team could trace problems.',
    details: [
      'Audited a marketplace analytics product, prioritized fixes and set up shared logs and monitoring for the team.',
    ],
    color: '#a7d9c2',
  },
  {
    id: 'epam',
    slug: 'epam2021',
    name: 'EPAM',
    field: 'Science × imaging',
    role: 'Software engineer',
    period: '2021–2022',
    title: 'One slide, 30 GB',
    action: 'Look closer',
    summary:
      'I built a map of microscope images so 30+ scientists could zoom in and mark the same spot.',
    story:
      'A single research slide can be 10–30 GB. I built the viewer that let 30+ lab scientists search, compare, and annotate thousands of them together with AI assistance.',
    details: [
      'Built a map viewer for 30+ scientists to search and annotate thousands of microscope images, each 10–30 GB.',
    ],
    color: '#70d2d3',
    url: 'https://www.epam.com',
  },
  {
    id: 'sperasoft',
    slug: 'sperasoft2019',
    name: 'Sperasoft',
    field: 'Games × creative tools',
    role: 'Software engineer',
    period: '2019–2021',
    title: 'From the editor to the pitch',
    action: 'Build the kickoff',
    summary:
      'I made tools that cut a four-hour art task in half and worked on team management in FIFA 22.',
    story:
      'I built gameplay features and editor tools for Halo, plus team management systems and menus for FIFA 22.',
    details: [
      'Cut a routine art task from four hours to two with Maya and Perforce integrations.',
      'Built editor tools and tests for Halo, and team management menus for FIFA 22.',
    ],
    color: '#ea9c79',
    logo: '/logos/sperasoft.png',
    mark: '/logos/sperasoft-mark.webp',
    url: 'https://sperasoft.com',
  },
  {
    id: 'kontur',
    slug: 'kontur2017',
    name: 'Kontur',
    field: 'Business × everyday life',
    role: 'Software engineer',
    period: '2017–2019',
    title: 'Starting a business',
    action: 'Make a sale',
    summary:
      'I built one tax payment integration that worked with three major banks.',
    story:
      'I built online business registration and a tax payment API for three banks. In customs software, my logs cut the time it took to find bugs in half.',
    details: [
      'Connected three banks to one tax payment API.',
      'Added logs that halved the time it took to find bugs in customs software.',
    ],
    color: '#8eafff',
    logo: '/logos/kontur.svg',
    url: 'https://kontur.ru',
  },
  {
    id: 'lumiprobe',
    slug: 'lumiprobe',
    name: 'Lumiprobe',
    field: 'Open source × chemistry',
    role: 'Contest winner',
    period: 'Python',
    title: 'Naming molecules',
    action: 'Build a molecule',
    summary:
      'I won an open-source contest with a Python program that turns molecular shorthand into chemical names.',
    story:
      'I won Lumiprobe’s open-source contest with a Python parser that reads SMILES and writes out the chemical name. Move a single group and the name changes, even when the formula stays the same.',
    details: [
      'Built a Python parser that turns SMILES strings into IUPAC names.',
      'Won Lumiprobe’s open-source contest.',
    ],
    color: '#ceaaf6',
    logo: '/logos/lumiprobe.svg',
    mark: '/logos/lumiprobe-mark.svg',
    url: 'https://github.com/buftio/buftinom/blob/main/buftinom/README.md',
  },
] as const satisfies readonly Fields[]

export type ProjectId = (typeof list)[number]['id']
export type Project = Omit<Fields, 'id'> & { id: ProjectId }
export const projects: readonly Project[] = list

export const monogram = (project: Project) =>
  project.id === 'yandex'
    ? 'Я'
    : project.id === 'epam'
      ? '<e>'
      : project.name.slice(0, 1)

export const waterLevel = -1.54
export const projectAngle = (index: number) => index * 0.59
export const projectPosition = (index: number): [number, number, number] => [
  Math.sin(projectAngle(index)) * 4.65,
  waterLevel,
  Math.cos(projectAngle(index)) * 4.65,
]
