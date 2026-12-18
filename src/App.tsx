import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import FrameCanvas from './components/FrameCanvas'
import Stage3D from './components/Stage3D'
import Product from './components/Product'
import { drawMake, drawSnap } from './draw'
import { assets, contact, links, nav, orderUrl, steps } from './config'
import { progress } from './progress'

gsap.registerPlugin(ScrollTrigger)

function OrderBtn({ dark = false }: { dark?: boolean }) {
  return (
    <a href={orderUrl} target="_blank" rel="noopener noreferrer"
      className={`pointer-events-auto inline-flex items-center gap-3 rounded-full px-8 py-4 text-xs font-medium uppercase tracking-[.25em] transition-colors ${dark ? 'bg-brown text-cream hover:bg-gold hover:text-brown' : 'bg-gold text-brown hover:bg-cream'}`}>
      Order now <span aria-hidden>→</span>
    </a>
  )
}

// Optional photo layer: hides itself if the file is not there yet.
function Bg({ src, opacity = 'opacity-50' }: { src: string; opacity?: string }) {
  return <img src={src} alt="" onError={(e) => { e.currentTarget.style.display = 'none' }} className={`absolute inset-0 h-full w-full object-cover ${opacity}`} />
}

export default function App() {
  const stage = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const [active, setActive] = useState('Home')
  const [open, setOpen] = useState(false)
  const lenisRef = useRef<Lenis | null>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  const go = (at: number | 'footer') => {
    const lenis = lenisRef.current, tl = tlRef.current, st = tl?.scrollTrigger
    if (!lenis) return
    if (at === 'footer') { lenis.scrollTo('footer', { duration: 2 }); return }
    if (st && tl) lenis.scrollTo(st.start + (at / tl.duration()) * (st.end - st.start), { duration: 2 })
  }
  useEffect(() => { if (open) lenisRef.current?.stop(); else lenisRef.current?.start() }, [open])

  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.1 })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const f = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(f); gsap.ticker.lagSmoothing(0)
    return () => { gsap.ticker.remove(f); lenis.destroy() }
  }, [])

  // Intro (plays once on load, not scrubbed)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-in', { y: 30, opacity: 0, stagger: .12, duration: 1.1, ease: 'power3.out', delay: .3 })
      gsap.from('#prod-intro', { y: 90, opacity: 0, scale: .92, duration: 1.8, ease: 'power3.out' })
      gsap.to('#prod-float', { y: -12, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' })
    }, stage)
    return () => ctx.revert()
  }, [])

  // One master scrubbed timeline: slides, product journey, frame sequences
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add({ desk: '(min-width: 768px)', mob: '(max-width: 767px)' }, (ctx) => {
      const desk = !!(ctx.conditions as Record<string, boolean>).desk
      const P = '#prod-inner'
      gsap.set(['#s2', '#s3', '#s4'], { yPercent: 100 })
      gsap.set(P, { x: desk ? '16vw' : '0vw', y: desk ? '0vh' : '-14vh', rotation: -8, scale: desk ? 1.1 : .95 })
      const slide = (id: string, at: number) => tl.to(id, { yPercent: 0, duration: 1, ease: 'power2.inOut' }, at)

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage.current, start: 'top top', end: `+=${desk ? 1000 : 900}%`, pin: true, scrub: .7, anticipatePin: 1,
          onUpdate: (s) => {
            progress.scroll = s.progress
            const t = s.progress * 10
            setActive(t < 1.5 ? 'Home' : t < 4.5 ? 'Experience' : t < 8.7 ? 'About' : 'Shop')
          },
        },
      })
      // 0–1 hero drift
      tl.to(P, { rotation: -3, scale: desk ? 1.18 : 1, y: desk ? '-2vh' : '-16vh', duration: 1 }, 0)
        .to('#hero-copy', { opacity: 0, y: -40, duration: .5 }, .9)
        .to(progress, { fx: .15, duration: .8 }, 1.2)
      // 1–2 scene 2 slides up; the bar turns horizontal and hands over to the snap frames
      slide('#s2', 1)
      tl.to(P, { x: '0vw', y: '0vh', rotation: -90, scale: desk ? 1.5 : 1.15, duration: 1, ease: 'power2.inOut' }, 1)
        .to(P, { opacity: 0, duration: .4 }, 1.6)
        .fromTo('#s2-copy', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, 2.2)
        .to(progress, { brk: 1, duration: 2 }, 2)
        .to('#s2-zoom', { scale: 1.08, duration: 2 }, 2)
        .to('#s2-copy', { opacity: 0, duration: .3 }, 3.7)
        .to(P, { x: desk ? '22vw' : '0vw', y: desk ? '0vh' : '-25vh', rotation: 0, scale: .5, duration: .01 }, 2.05)
      // 4–8 how it's made
      slide('#s3', 4)
      tl.fromTo('#s3-in', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .5 }, 4.5)
        .to(progress, { steps: 1, duration: 3, onUpdate: () => setStep(Math.min(4, Math.floor(progress.steps * 5))) }, 5)
        .to(P, { opacity: 1, duration: .5 }, 7.3)
      // 8–10 reveal: product carried into the final scene, label wraps on
      slide('#s4', 8)
      tl.to(P, { x: '0vw', y: desk ? '2vh' : '0vh', scale: desk ? 1.1 : .95, duration: 1, ease: 'power2.inOut' }, 8)
        .to(progress, { fx: 1, duration: .8 }, 8.2)
        .fromTo('#s4-bg', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .8 }, 8.6)
        .fromTo('#label', { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: .6 }, 9)
        .fromTo('#s4-copy', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .6 }, 9.2)
        .to({}, { duration: .2 }, 9.8)
      tlRef.current = tl
      ScrollTrigger.create({ trigger: 'footer', start: 'top 60%', onEnter: () => setActive('Contact'), onLeaveBack: () => setActive('Shop') })
    })
    return () => mm.revert()
  }, [])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-white mix-blend-difference md:px-[8vw]">
        <a href="#home" onClick={(e) => { e.preventDefault(); go(0) }} className="font-display text-base uppercase tracking-[.25em] md:text-lg">Aura Naturals</a>
        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {nav.map((n) => (
            <a key={n.label} href={`#${n.label.toLowerCase()}`} onClick={(e) => { e.preventDefault(); go(n.at) }}
              aria-current={active === n.label ? 'page' : undefined}
              className={`border-b pb-1 text-[11px] uppercase tracking-[.25em] transition-opacity ${active === n.label ? 'border-current' : 'border-transparent opacity-70 hover:opacity-100'}`}>
              {n.label}
            </a>
          ))}
        </nav>
        <a href={orderUrl} target="_blank" rel="noopener noreferrer" className="hidden text-[11px] uppercase tracking-[.25em] md:block">Order</a>
        <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} className="text-[11px] uppercase tracking-[.25em] md:hidden">Menu</button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-brown px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between">
            <span className="font-display text-base uppercase tracking-[.25em]">Aura Naturals</span>
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="text-[11px] uppercase tracking-[.25em]">Close</button>
          </div>
          <nav aria-label="Mobile" className="mt-16 flex flex-col gap-6 font-display text-4xl">
            {nav.map((n) => (
              <a key={n.label} href={`#${n.label.toLowerCase()}`}
                onClick={(e) => { e.preventDefault(); lenisRef.current?.start(); setOpen(false); go(n.at) }}
                className={active === n.label ? 'text-gold' : 'text-cream'}>{n.label}</a>
            ))}
          </nav>
          <div className="mt-auto"><OrderBtn /></div>
        </div>
      )}

      <div ref={stage} className="relative h-svh w-full overflow-hidden bg-brown">
        {/* 1 · Hero */}
        <section id="s1" className="absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_50%_35%,#6b3d2a_0%,#3B2118_45%,#1d0f0a_100%)]">
          <Bg src={assets.heroBg} />
          <div className="absolute inset-x-0 bottom-0 z-10 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:inset-x-auto md:bottom-auto md:left-[8vw] md:top-1/2 md:max-w-[34rem] md:-translate-y-1/2 md:p-0">
            <div id="hero-copy" className="text-center md:text-left">
              <p className="hero-in mb-4 text-[11px] uppercase tracking-[.35em] text-gold">Premium handmade chocolate</p>
              <h1 className="hero-in font-display text-[2.6rem] leading-[1.05] md:text-7xl">Crafted slowly.<br /><em className="text-gold">Savoured completely.</em></h1>
              <p className="hero-in mt-5 text-sm leading-relaxed text-cream/75 md:text-base">Small-batch chocolate, made by hand from carefully chosen cocoa. Rich, smooth and unmistakably Aura.</p>
              <div className="hero-in mt-7"><OrderBtn /></div>
            </div>
          </div>
        </section>

        {/* 2 · The snap */}
        <section id="s2" className="absolute inset-0 z-[2] bg-[#1d0f0a]">
          <div id="s2-zoom" className="absolute inset-0">
            <FrameCanvas {...assets.frames.snap} pkey="brk" draw={drawSnap} label="A chocolate bar snapping in two" className="h-full w-full" />
          </div>
          <div id="s2-copy" className="absolute inset-x-0 bottom-0 px-6 pb-[max(3rem,env(safe-area-inset-bottom))] text-center">
            <p className="mb-3 text-[11px] uppercase tracking-[.35em] text-gold">The moment</p>
            <h2 className="font-display text-4xl md:text-6xl">Hear it. Feel it.</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-cream/70">One clean snap, then a melt that stays with you.</p>
          </div>
        </section>

        {/* 3 · How it's made */}
        <section id="s3" className="absolute inset-0 z-[3] bg-[#1d0f0a]">
          <div id="s3-in" className="flex h-full flex-col md:flex-row-reverse">
            <div className="h-[46%] md:h-full md:w-1/2">
              <FrameCanvas {...assets.frames.make} pkey="steps" draw={drawMake} label="Chocolate-making process" className="h-full w-full" />
            </div>
            <div className="flex flex-1 flex-col justify-center px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:w-1/2 md:flex-none md:px-[6vw]">
              <p className="text-[11px] uppercase tracking-[.35em] text-gold">How it's made</p>
              <div key={step} className="step-in mt-4">
                <span className="font-display text-xl text-gold/70">0{step + 1} / 05</span>
                <h2 className="mt-2 font-display text-3xl md:text-6xl">{steps[step].t}</h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-cream/70 md:text-base">{steps[step].d}</p>
              </div>
              <div className="mt-6 flex gap-2">
                {steps.map((_, i) => <span key={i} className={`h-[2px] max-w-16 flex-1 transition-colors ${i <= step ? 'bg-gold' : 'bg-cream/20'}`} />)}
              </div>
            </div>
          </div>
        </section>

        {/* 4 · Product reveal */}
        <section id="s4" className="absolute inset-0 z-[4] overflow-hidden bg-cream text-brown">
          <Bg src={assets.finalBg} opacity="opacity-30" />
          <h2 id="s4-bg" className="absolute inset-x-0 top-[16%] text-center font-display text-[30vw] font-black leading-none tracking-tight text-brown md:top-[10%] md:text-[18vw]">AURA</h2>
          <div id="s4-copy" className="absolute inset-x-0 bottom-0 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-center">
            <p className="mb-2 text-[11px] uppercase tracking-[.35em] text-brown/60">Aura Naturals</p>
            <p className="mb-6 font-display text-2xl md:text-4xl">Handmade, one batch at a time.</p>
            <OrderBtn dark />
          </div>
        </section>

        <Stage3D />

        {/* Persistent product: carried across every scene */}
        <div id="prod-intro" className="pointer-events-none absolute inset-0 z-20 grid place-items-center">
          <div id="prod-inner" className="relative w-[min(46vw,260px)] md:w-[min(24vw,320px)]">
            <div id="prod-float" className="relative">
              <Product />
              <div id="label" className="absolute inset-x-[-6%] top-[40%] flex h-[20%] flex-col items-center justify-center bg-cream text-brown shadow-lg" style={{ opacity: 0 }}>
                <span className="font-display text-[clamp(.8rem,1.9vw,1.35rem)] font-bold uppercase tracking-[.22em]">Aura Naturals</span>
                <span className="mt-1 text-[clamp(.45rem,.9vw,.65rem)] uppercase tracking-[.3em] text-gold">Handmade chocolate</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-[#1d0f0a] px-6 py-14 text-cream/80 md:px-[8vw]">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <p className="font-display text-2xl uppercase tracking-[.2em] text-cream">Aura Naturals</p>
            <p className="mt-3 text-sm text-cream/60">Premium handmade chocolate.</p>
          </div>
          <nav aria-label="Company"><ul className="space-y-2 text-sm">{links.company.map(([l, h]) => <li key={l}><a href={h} className="hover:text-gold">{l}</a></li>)}</ul></nav>
          <address className="space-y-2 text-sm not-italic"><p>{contact.email}</p><p>{contact.phone}</p><p>{contact.address}</p></address>
          <nav aria-label="Social"><ul className="space-y-2 text-sm">{links.social.map(([l, h]) => <li key={l}><a href={h} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{l}</a></li>)}</ul></nav>
        </div>
        <p className="mt-12 border-t border-cream/10 pt-6 text-xs text-cream/40">© {new Date().getFullYear()} Aura Naturals. All rights reserved.</p>
      </footer>
    </>
  )
}
