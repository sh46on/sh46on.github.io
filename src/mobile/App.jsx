import { startTransition, Suspense, useCallback, useState } from 'react'
import './index.css'
import Bars, { Loader } from './Bars'
import Hero, { Marquee } from './Hero'
import Build from './Build'
import { CaseStudy, Work } from './Work'
import { About, Gallery } from './About'
import { Certificate, Earlier, Journey, Learning, Toolkit } from './Journey'
import { Contact, Footer } from './Contact'
import { useReveals } from './motion'
import { useReading } from '../hooks'

export default function App() {
  const [reading, open, close] = useReading()
  const [paper, setPaper] = useState(null) // { cert, from }
  useReveals()
  const show = useCallback((cert, from) => startTransition(() => setPaper({ cert, from })), [])
  const hide = useCallback(() => setPaper(null), [])
  return (
    <>
      <Loader />
      <a className="skip" href="#work">Skip to selected work</a>
      <div className="aurora" aria-hidden="true" />
      <Bars />
      <main>
        <Hero />
        <Marquee />
        {/* Each Suspense comes to life in a turn of its own, so a tap never has to wait for the whole page. */}
        <Suspense><Build /></Suspense>
        <Suspense><Work onOpen={open} /></Suspense>
        <Suspense><About /></Suspense>
        <Suspense><Gallery /></Suspense>
        <Suspense><Journey /></Suspense>
        <Suspense><Toolkit /></Suspense>
        <Suspense><Earlier /></Suspense>
        <Suspense><Learning onCert={show} /></Suspense>
        <Suspense><Contact /></Suspense>
      </main>
      <Suspense><Footer /></Suspense>
      {reading && <CaseStudy {...reading} onClosed={close} />}
      {paper && <Certificate {...paper} onClosed={hide} />}
    </>
  )
}
