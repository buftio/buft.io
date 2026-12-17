import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { projects } from '@/lib/projects'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Project card from buft.io'

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = projects.find((item) => item.slug === slug)!
  const root = process.cwd()
  // Leave room for the pig, last bead, shopfront and boat at the right edge.
  const keepEdge = ['quantori', 'lumiprobe', 'kontur', 'marketdata'].includes(
    project.id,
  )
  const [heading, body, mono, icon, still] = await Promise.all([
    readFile(join(root, 'src/app/p/cormorant.woff')),
    readFile(join(root, 'public/fonts/manrope-regular.ttf')),
    readFile(join(root, 'public/fonts/dm-mono.ttf')),
    readFile(join(root, 'src/app/icon.svg')),
    readFile(join(root, 'src/app/p/card-art', project.id + '.jpg')),
  ])
  return new ImageResponse(
    <div
      style={{
        ...size,
        display: 'flex',
        justifyContent: 'center',
        flexDirection: 'column',
        paddingLeft: 66,
        backgroundColor: '#130e19',
        color: '#fff1da',
        fontFamily: 'Manrope',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: keepEdge ? 0 : -92,
          height: 630,
          width: 945,
          backgroundImage:
            'url(data:image/jpeg;base64,' + still.toString('base64') + ')',
          backgroundSize: '945px 630px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          ...size,
          background:
            'linear-gradient(90deg, #130e19 29%, rgba(19,14,25,.95) 34%, rgba(19,14,25,.76) 45%, rgba(19,14,25,.57) 52%, transparent 69%), linear-gradient(0deg, rgba(19,14,25,.62), transparent 27%, transparent 82%, rgba(19,14,25,.32))',
        }}
      />
      <div
        style={{
          display: 'flex',
          position: 'absolute',
          top: 48,
          left: 66,
          alignItems: 'center',
          gap: 14,
          fontSize: 27,
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            backgroundImage:
              'url(data:image/svg+xml;base64,' + icon.toString('base64') + ')',
            backgroundSize: '44px 44px',
          }}
        />
        <span>buft.io</span>
        <span style={{ color: '#e2c8b3' }}> / Igor Ostanin</span>
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: 78,
          flexDirection: 'column',
          width: 566,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            fontFamily: 'DM Mono',
            fontSize: 24,
            letterSpacing: 3.2,
            color: project.color,
          }}
        >
          <div
            style={{ width: 45, height: 2, backgroundColor: project.color }}
          />
          {project.name.toUpperCase()} · {project.period.toUpperCase()}
        </div>
        <div
          style={{
            fontSize: project.title.length > 24 ? 82 : 89,
            fontFamily: 'Cormorant',
            fontWeight: 500,
            lineHeight: 1,
            letterSpacing: -3.2,
            marginTop: 20,
            marginBottom: 27,
            marginLeft: -3,
            textShadow: '0 3px 16px rgba(20,7,14,.7)',
          }}
        >
          {project.title.replace(/\b(a|to) /g, '$1\u00a0')}
        </div>
        <div
          style={{
            fontSize: 27,
            lineHeight: 1.39,
            color: '#f5e0d2',
            width: 520,
            textShadow: '0 1px 6px rgba(20,7,14,.9)',
          }}
        >
          {project.summary}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Cormorant', data: heading, weight: 500 },
        { name: 'Manrope', data: body, weight: 400 },
        { name: 'DM Mono', data: mono, weight: 400 },
      ],
    },
  )
}
