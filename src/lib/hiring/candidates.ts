export type Check = 'technical' | 'project' | 'security' | 'clarify'
export type Evidence = 'application' | Check | 'salary'
export type Candidate = {
  id: string
  name: string
  role: string
  tags: string[]
  years: number
  ask: number
  floor: number
  intro: string
  project: string
  evidence: Record<Check, string>
  qualified: boolean
  discrepancy: boolean
  rejectProof: Evidence[]
  review: string
}

export const vacancy = {
  role: 'Senior full-stack engineer',
  tags: ['React', 'TypeScript', 'Python', 'PostgreSQL'],
  years: 3,
  seats: 2,
  checks: 12,
  cap: 120,
  budget: 220,
}

export const evidenceNames: Record<Evidence, string> = {
  application: 'Application',
  technical: 'Round 1 · Stack',
  project: 'Round 2 · Project',
  security: 'Security check',
  clarify: 'Follow-up documents',
  salary: 'Salary conversation',
}

export const candidates: Candidate[] = [
  {
    id: 'mira',
    name: 'Mira Solano',
    role: 'Senior iOS engineer',
    tags: ['Swift', 'SwiftUI', 'TypeScript'],
    years: 7,
    ask: 100,
    floor: 95,
    intro: 'I build iPhone apps. I would like to try web development next.',
    project: 'A travel app with offline maps and a small TypeScript bridge.',
    evidence: {
      technical:
        'I wrote the TypeScript bridge in our iOS app. I haven’t built a React form or a Python API yet.',
      project:
        'I made the maps work offline and shipped the iOS app. Another team ran the website and server.',
      security: 'Seven years of iOS work confirmed.',
      clarify:
        'My reference can vouch for my iPhone work. I’d be learning web development here.',
    },
    qualified: false,
    discrepancy: false,
    rejectProof: ['application', 'technical', 'project'],
    review:
      'Mira shipped the mobile app. The server and website belonged to another team.',
  },
  {
    id: 'denis',
    name: 'Denis Karpov',
    role: 'Senior full-stack engineer',
    tags: ['React', 'TypeScript', 'Python', 'PostgreSQL', 'AWS'],
    years: 6,
    ask: 110,
    floor: 100,
    intro:
      'Six years building web products. I led the complete checkout rebuild.',
    project: 'A new React checkout and Python payment service for a busy shop.',
    evidence: {
      technical:
        'TypeScript runs the page in the browser. A transaction keeps the form open, I think.',
      project:
        'I followed a checkout tutorial and updated its README. I didn’t change the code.',
      security:
        'One year in customer support confirmed. No record of an engineering role.',
      clarify:
        'I counted the five years I spent watching coding videos at home, too.',
    },
    qualified: false,
    discrepancy: false,
    rejectProof: ['technical', 'project', 'security', 'clarify'],
    review:
      'Denis counted five years of study as work experience. His employer confirmed a year in support.',
  },
  {
    id: 'aiko',
    name: 'Aiko Tanaka',
    role: 'Senior full-stack engineer',
    tags: ['React', 'TypeScript', 'Python', 'PostgreSQL', 'AWS ECS'],
    years: 6,
    ask: 125,
    floor: 110,
    intro:
      'I like owning a feature from the React screen to the database. Open to discussing the offer.',
    project: 'A research workspace built with Next.js, Django, and PostgreSQL.',
    evidence: {
      technical:
        'I validate the form in React and check it again in Python. A unique key in PostgreSQL stops double submissions.',
      project:
        'I built our research workspace. When search slowed down I added an index and measured the same queries again.',
      security: 'Two references confirm six years in production. Dates match.',
      clarify: 'The project lead can confirm my dates.',
    },
    qualified: true,
    discrepancy: false,
    rejectProof: [],
    review:
      'Aiko shipped the full stack. Her opening ask was high, but at 110 there’s room in the budget for a second hire.',
  },
  {
    id: 'samuel',
    name: 'Samuel Okafor',
    role: 'Full-stack engineer',
    tags: ['Python', 'React', 'TypeScript', 'PostgreSQL', 'Docker'],
    years: 5,
    ask: 105,
    floor: 105,
    intro:
      'Five years taking internal tools from rough requirements to daily use.',
    project:
      'A dispatch tool at Northwind Logistics. Reference attached under NW Freight.',
    evidence: {
      technical:
        'I send typed data to a Python API. The database saves the job before the background worker picks it up.',
      project:
        'I built dispatch. If a driver retried a request, we used the original job ID to avoid booking it twice.',
      security:
        'The CV says Northwind Logistics. The reference says NW Freight. Same dates.',
      clarify:
        'Here’s the name change on the company register. My manager at NW Freight confirmed all five years.',
    },
    qualified: true,
    discrepancy: true,
    rejectProof: [],
    review:
      'Northwind became NW Freight. The name changed during Samuel’s five years building dispatch tools.',
  },
  {
    id: 'lena',
    name: 'Lena Fischer',
    role: 'Senior backend engineer',
    tags: ['Java', 'Kotlin', 'Kafka', 'PostgreSQL'],
    years: 8,
    ask: 110,
    floor: 105,
    intro:
      'Eight years on JVM services. I am looking for another backend role.',
    project: 'A Kotlin order service and a Kafka event pipeline.',
    evidence: {
      technical:
        'I work with Java and PostgreSQL. A separate team handles the web forms.',
      project:
        'I built the Kotlin service that puts incoming orders back in sequence.',
      security: 'Eight years in backend engineering confirmed.',
      clarify: 'I’m looking for another backend role on the JVM.',
    },
    qualified: false,
    discrepancy: false,
    rejectProof: ['application', 'technical', 'project', 'clarify'],
    review:
      'Lena wants to stay on the JVM. She’d be a strong referral for a Java team.',
  },
  {
    id: 'rustam',
    name: 'Rustam Aliyev',
    role: 'Principal full-stack engineer',
    tags: ['Python', 'React', 'TypeScript', 'PostgreSQL', 'Terraform'],
    years: 10,
    ask: 150,
    floor: 135,
    intro:
      'Looking to lead architecture across several teams. Salary is at principal level.',
    project:
      'A platform shared by six product teams, with Python services and React tools.',
    evidence: {
      technical:
        'I validate the submission in Python and write both records in one transaction. React gets the saved ID.',
      project:
        'I led a platform shared by six teams. I’d want responsibility for the whole architecture here.',
      security: 'Ten years in engineering confirmed.',
      clarify: 'I’d only move for a job leading several teams.',
    },
    qualified: false,
    discrepancy: false,
    rejectProof: ['application', 'project', 'clarify', 'salary'],
    review:
      'Rustam wants to lead several teams. His minimum of 135 also exceeds the limit of 120.',
  },
]
