import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Home } from '@/components/home'
import type { Project } from '@/lib/projects'
import { projects } from '@/lib/projects'
import { author } from '@/lib/profile'
import { siteUrl } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

const pageTitle = (project: Project) =>
  `${project.name}: ${project.title} — Igor Ostanin`

const pageDescription = (project: Project) =>
  project.id === 'lumiprobe'
    ? `Open-source contest winner, ${project.name}. ${project.summary}`
    : `${project.role} at ${project.name}. ${project.summary}`

const imageAlt = (project: Project) =>
  `${project.name}: ${project.title} — project card by Igor Ostanin`

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug)
  if (!project) return {}
  const title = pageTitle(project)
  const description = pageDescription(project)
  const image = {
    url: `/p/${slug}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: imageAlt(project),
  }
  return {
    title: { absolute: title },
    description,
    authors: [{ name: 'Igor Ostanin', url: siteUrl }],
    alternates: { canonical: `/p/${slug}` },
    openGraph: {
      type: 'website',
      siteName: 'buft.io',
      locale: 'en_US',
      title,
      description,
      url: `/p/${slug}`,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

function structuredData(project: Project) {
  const url = `${siteUrl}/p/${project.slug}`
  const name = `${project.name}: ${project.title}`
  const work: Record<string, unknown> = {
    '@type': 'CreativeWork',
    '@id': `${url}#work`,
    name,
    headline: name,
    description: pageDescription(project),
    url,
    inLanguage: 'en',
    image: `${url}/opengraph-image`,
    author,
    isPartOf: { '@id': `${siteUrl}/#website` },
    mainEntityOfPage: url,
  }
  if (project.url && project.id !== 'lumiprobe') {
    work.about = {
      '@type': 'Organization',
      name: project.name,
      url: project.url,
    }
  }
  if (project.url && project.id === 'lumiprobe') work.sameAs = project.url
  return {
    '@context': 'https://schema.org',
    '@graph': [
      work,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Igor Ostanin',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: project.name,
            item: url,
          },
        ],
      },
    ],
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  const index = projects.findIndex((item) => item.slug === slug)
  if (index < 0) notFound()
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData(projects[index])),
        }}
      />
      <Home initial={index} />
      <noscript>
        <Link href="/" prefetch={false} style={backToGarden}>
          ← Back to the garden
        </Link>
      </noscript>
    </>
  )
}

const backToGarden = {
  position: 'fixed',
  left: 16,
  bottom: 16,
  zIndex: 60,
  display: 'flex',
  alignItems: 'center',
  minHeight: 44,
  padding: '0 18px',
  borderRadius: 999,
  border: '1px solid #665041',
  background: '#181512e6',
  color: '#f4e9dc',
  fontSize: 14,
  textDecoration: 'none',
} as const
