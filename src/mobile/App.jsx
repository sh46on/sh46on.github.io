import { useCallback, useState } from 'react'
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
  const show = useCallback((cert, from) => setPaper({ cert, from }), [])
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
        <Build />
        <Work onOpen={open} />
        <About />
        <Gallery />
        <Journey />
        <Toolkit />
        <Earlier />
        <Learning onCert={show} />
        <Contact />
      </main>
      <Footer />
      {reading && <CaseStudy {...reading} onClosed={close} />}
      {paper && <Certificate {...paper} onClosed={hide} />}
    </>
  )
}
