import { Engraving } from './engraving'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Brand } from '@/components/brand'
import { siteUrl } from '@/lib/site'
import { author } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { projectPath } from '@/components/project-link'
import { ThanksAnalytics } from './analytics'
import './thanks.css'

const title = 'Thanks & inspirations — Igor Ostanin'
const description =
  'The people, games and open resources behind Igor Ostanin’s lake and the nine little worlds around it.'
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/thanks' },
  openGraph: {
    title,
    description,
    url: '/thanks',
    type: 'website',
    siteName: 'buft.io',
    images: [{ url: '/opengraph-image.png', alt: 'Igor Ostanin’s portfolio' }],
  },
}

function Source({ href, children }: { href: string; children: string }) {
  return (
    <a href={href}>
      {children}
      <ArrowUpRight aria-hidden="true" size={14} />
    </a>
  )
}

function Visit({ id }: { id: string }) {
  const index = projects.findIndex((project) => project.id === id)
  return <a href={projectPath(index)}>{projects[index].name}</a>
}

export default function Thanks() {
  return (
    <main className="thanks">
      <ThanksAnalytics />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: title,
            url: siteUrl + '/thanks',
            author,
            isPartOf: { '@id': siteUrl + '/#website' },
          }),
        }}
      />
      <header>
        <Link href="/" className="brand" aria-label="Back to the lake">
          <Brand />
        </Link>
        <h1>
          Thank you<span>.</span>
        </h1>
        <p>
          A few games I love found their way into this place. The lake started
          with someone else’s website.
        </p>
      </header>
      <article>
        <section>
          <h2>
            <Engraving plate="lake" />
            The lake
          </h2>
          <div>
            <h3>
              <Source href="https://theyearofgreta.com/">
                The Year of Greta
              </Source>
            </h3>
            <p>
              Greta Thunberg stands still while a whole year spins around her. I
              loved that idea. Here, a traveler sits on a rock and you circle
              the lake to find my work.
            </p>
            <p>
              Thank you to{' '}
              <Source href="https://discourse.threejs.org/t/the-year-of-greta-thunberg/12380">
                Superhero Cheesecake
              </Source>{' '}
              and Colorbleed for showing me how much a single scene can say.
            </p>
          </div>
        </section>
        <section>
          <h2>
            <Engraving plate="games" />
            Games
          </h2>
          <div>
            <h3>
              <Source href="https://factorio.com/">Factorio</Source>
            </h3>
            <p>
              For the joy of watching the first thing roll down a belt you just
              built. Thanks to Wube for that feeling. I wanted a little of it in{' '}
              <Visit id="kontur" />.
            </p>
            <h3>
              <Source href="https://papersplea.se/">Papers, Please</Source>
            </h3>
            <p>
              Lucas Pope made a rubber stamp feel heavy. That’s where the big
              “Approved” stamp on the business registration form came from.
            </p>
            <h3>
              <Source href="https://tetris.com/about">Tetris</Source>
            </h3>
            <p>
              Thank you, Alexey Pajitnov, for the pleasure of turning a piece
              once more and seeing exactly where it fits.
            </p>
            <h3>Rocket jumping</h3>
            <p>
              To the players who found a way to fly and showed everyone else.
              The little guy in <Visit id="sperasoft" /> dreams about it.
            </p>
          </div>
        </section>
        <section>
          <h2>
            <Engraving plate="lens" />
            Under the lens
          </h2>
          <div>
            <h3>
              <Source href="https://camelyon16.grand-challenge.org/Data/">
                CAMELYON16
              </Source>
            </h3>
            <p>
              The slide in <Visit id="epam" /> is real. Thank you to the teams
              at Radboud UMC and UMC Utrecht who shared <code>tumor_091</code>{' '}
              under CC0, and to the pathologists who drew the outlines. The
              spread in the game is fictional.
            </p>
          </div>
        </section>
        <section>
          <h2>
            <Engraving plate="type" />
            Tools & type
          </h2>
          <div>
            <p>
              To the people who build and maintain{' '}
              <Source href="https://threejs.org/">Three.js</Source>,{' '}
              <Source href="https://r3f.docs.pmnd.rs/">
                React Three Fiber
              </Source>{' '}
              and <Source href="https://drei.docs.pmnd.rs/">Drei</Source>, thank
              you for making a playground out of the browser.
            </p>
            <p>
              The icons come from{' '}
              <Source href="https://lucide.dev/">Lucide</Source>. The type is{' '}
              <Source href="https://github.com/CatharsisFonts/Cormorant">
                Cormorant
              </Source>
              ,{' '}
              <Source href="https://fonts.google.com/specimen/Manrope">
                Manrope
              </Source>{' '}
              and{' '}
              <Source href="https://github.com/googlefonts/dm-mono">
                DM Mono
              </Source>
              .
            </p>
          </div>
        </section>
        <footer>
          <p>
            And thank you for playing.
            <br />
            Igor
          </p>
          <Link href="/">
            <ArrowLeft size={17} aria-hidden="true" /> Back to the lake
          </Link>
        </footer>
      </article>
    </main>
  )
}
