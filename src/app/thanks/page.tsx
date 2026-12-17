import { type ReactNode } from 'react'
import { Sketch, type SketchId } from './sketch'
import { Engraving } from './engraving'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Brand } from '@/components/brand'
import { siteUrl } from '@/lib/site'
import { author } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { projectPath } from '@/components/project-link'
import { ThanksAnalytics } from './analytics'
import './thanks.css'
import './sketch.css'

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

function Credit({
  id,
  source,
  children,
}: {
  id: SketchId
  source: ReactNode
  children: ReactNode
}) {
  const index = projects.findIndex((project) => project.id === id)
  return (
    <div className="credit">
      <h3>{source}</h3>
      <p>{children}</p>
      <a className="visit-sketch" href={projectPath(index)}>
        <Sketch id={id} />
        <span>
          {projects[index].name} <ArrowRight size={14} aria-hidden="true" />
        </span>
      </a>
    </div>
  )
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
        <Link href="/" className="brand" aria-label="buft.io, back to the lake">
          <Brand />
        </Link>
        <h1>
          Thank you<span>.</span>
        </h1>
        <p>
          I owe the lake to another website and the tomato delivery to a game I
          love.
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
              Greta Thunberg stands still while a whole year spins around her.
              In my version, a traveler sits on a rock, with a different job in
              each lotus.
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
            <Credit
              id="kontur"
              source={<Source href="https://factorio.com/">Factorio</Source>}
            >
              Thank you, Wube, for that moment when the first thing rolls down a
              belt you just built. In my town it’s a tomato.
            </Credit>
            <Credit
              id="yandex"
              source={
                <Source href="https://papersplea.se/">Papers, Please</Source>
              }
            >
              Lucas Pope made a rubber stamp feel heavy. Mine approves a
              business or hires a candidate. Sometimes it wakes the cat.
            </Credit>
            <Credit
              id="quantori"
              source={<Source href="https://tetris.com/about">Tetris</Source>}
            >
              Alexey Pajitnov taught me the pleasure of turning a piece one last
              time. In the lab, it’s a molecule.
            </Credit>
            <Credit id="sperasoft" source="Level makers">
              To everyone who’s moved a ramp by one pixel, tried the jump, then
              moved it back.
            </Credit>
          </div>
        </section>
        <section>
          <h2>
            <Engraving plate="lens" />
            Real samples
          </h2>
          <div>
            <Credit
              id="epam"
              source={
                <Source href="https://camelyon16.grand-challenge.org/Data/">
                  CAMELYON16
                </Source>
              }
            >
              The microscope slide is real. Thank you to Radboud UMC and UMC
              Utrecht for sharing <code>tumor_091</code> under CC0, and to the
              pathologists who drew the outlines. The spread in the game is
              fictional.
            </Credit>
            <Credit id="glite" source="The café voice">
              Thank you, Dvortygirl, for recording{' '}
              <Source href="https://commons.wikimedia.org/wiki/File:En-us-desert-noun.ogg">
                desert
              </Source>{' '}
              and{' '}
              <Source href="https://commons.wikimedia.org/wiki/File:En-us-dessert.ogg">
                dessert
              </Source>
              . A little stress on the second syllable makes all the difference
              to a hungry guest.
            </Credit>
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
