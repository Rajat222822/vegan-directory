'use client'

import { useState } from 'react'
import { Figtree, IBM_Plex_Mono, Inter } from 'next/font/google'
import Elias from '@/components/ui/elias-author-hero'
import type { EliasProps } from '@/components/ui/elias-author-hero'

/**
 * Elias demo: the original author hero.
 *
 * Differences from the upstream demo:
 * - Fonts load through next/font (Inter 900, Figtree 300-600, IBM Plex Mono 400) instead of inline base64 @font-face.
 * - The portrait is a transparent cut-out served from /public/images/elias-portrait.webp.
 *
 * Requires: motion, lucide-react
 */

const display = Inter({ weight: '900', subsets: ['latin'], variable: '--font-elias-display', display: 'swap' })
const sans = Figtree({ weight: ['300', '400', '500', '600'], subsets: ['latin'], variable: '--font-elias-sans', display: 'swap' })
const mono = IBM_Plex_Mono({ weight: '400', subsets: ['latin'], variable: '--font-elias-mono', display: 'swap' })

// Points the component's font tokens at the next/font families (more specific than the block's own defaults)
const FONT_CSS = `
.elias-demo [data-slot='elias'],
.elias-demo .ea-hero {
  --font-ea-display: var(--font-elias-display), ui-sans-serif, system-ui, sans-serif;
  --font-ea-sans: var(--font-elias-sans), ui-sans-serif, system-ui, sans-serif;
  --font-ea-mono: var(--font-elias-mono), ui-monospace, 'Courier New', monospace;
}
`

const BOOKS: NonNullable< EliasProps['books'] > = [
  {
    label: 'The Latest Book',
    title: 'A More Intentional Life',
    coverLines: ['A more', 'inten-', 'tional', 'life'],
    topics: ['Ideas', 'Behavior', 'Life'],
    art: 'sunrise',
    colors: { cover: '#f8dccb', type: '#171412', spine: '#ff9f80' },
    chapter: 'Chapter one',
    chapterTitle: 'The quiet hours',
    text: 'The quiet hours are where we decide who we become. Not in the meetings we fill, but in the unclaimed minutes between them, when no one is asking anything of us at all.'
  },
  {
    label: 'Also by Elias',
    title: 'Deep Work, Light Life',
    coverLines: ['Deep', 'work,', 'light', 'life'],
    topics: ['Work', 'Focus', 'Craft'],
    art: 'lamp',
    colors: { cover: '#d3e3d2', type: '#171412', spine: '#8fb59a' },
    chapter: 'Chapter one',
    chapterTitle: 'Busy is not useful',
    text: 'Most of what fills a working day is motion, not progress. The work that matters rarely shouts; it waits for a quiet hour and a single, unbroken thought.'
  },
  {
    label: 'Also by Elias',
    title: 'Notes on Being Here',
    coverLines: ['Notes', 'on being', 'here'],
    topics: ['Attention', 'Presence', 'Habit'],
    art: 'path',
    colors: { cover: '#e2daf0', type: '#171412', spine: '#b4a6d8' },
    chapter: 'Chapter one',
    chapterTitle: 'The long walk home',
    text: 'Attention is the rarest form of generosity. To give it, we have to put something down first: the phone, the plan, the small need to be somewhere else.'
  },
  {
    label: 'Also by Elias',
    title: 'Small Days, Long Life',
    coverLines: ['Small', 'days,', 'long', 'life'],
    topics: ['Time', 'Habit', 'Meaning'],
    art: 'days',
    colors: { cover: '#d3e6f1', type: '#171412', spine: '#a3c8de' },
    chapter: 'Chapter one',
    chapterTitle: 'One honest page',
    text: 'A life is made of ordinary days. Change what one of them holds, one honest page, one slow meal, one call returned, and the years begin to follow.'
  }
]

// The preview renderer photographs the page right after load with ?capture=1; it gets the settled hero (no splash, no entrance)
const isCapture = () => typeof window !== 'undefined' && /[?&]capture=1/.test(window.location.search)

export default function Demo() {
  const [capture] = useState(isCapture)

  return (
    <div className={`elias-demo ${display.variable} ${sans.variable} ${mono.variable}`}>
      <style>{FONT_CSS}</style>
      <Elias
        reducedMotion={capture ? true : undefined}
        brand={{ name: 'Elias', href: '#top' }}
        navLinks={{
          left: [
            { label: 'Home', href: '#top', active: true },
            { label: 'About me', href: '#about' }
          ],
          right: [
            { label: 'Books', href: '#books' },
            { label: 'Journal', href: '#journal' }
          ]
        }}
        navCta={{ label: 'Contact', href: '#contact' }}
        navStatus={{ label: 'Now writing', detail: 'Book two' }}
        name={{ first: 'Elias', last: 'Monroe' }}
        intro={{
          roles: ['Author', 'Thinker', 'Researcher'],
          headline: ['Stories and ideas', 'for a more thoughtful', 'tomorrow.'],
          description:
            'I write about human behavior, modern work, and the ideas that shape a better, more intentional life.'
        }}
        portrait={{
          src: '/images/elias-portrait.webp',
          width: 1125,
          height: 1625,
          alt: 'Portrait in a dark coat, black turtleneck and round glasses, looking off to the side'
        }}
        books={BOOKS}
        bookCard={{ href: '#books', open: 'Open', close: 'Close and show the next book', folio: '1' }}
        letter={{
          eyebrow: 'A letter to tomorrow',
          greeting: 'Dear tomorrow,',
          stamp: 'Seal & send',
          postmark: 'Tomorrow',
          seal: 'E',
          sealing: 'Sealed for tomorrow',
          messages: [
            'I will put my phone in the drawer and finish one thing I care about.',
            'I will take the long walk home and listen more than I speak.',
            'I will write one honest page before I open my inbox.',
            'I will say no to one meeting and yes to one quiet hour.'
          ],
          counter: 'Letter'
        }}
        socialLinks={[
          { label: 'LinkedIn', href: 'https://www.linkedin.com' },
          { label: 'Twitter', href: 'https://x.com' },
          { label: 'Instagram', href: 'https://www.instagram.com' }
        ]}
      />
    </div>
  )
}
