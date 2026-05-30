import { createContext, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import Loader      from './components/Loader'
import Navbar      from './components/Navbar'
import HeroOverlay from './components/HeroOverlay'
import Gallery     from './components/Gallery'
import Contact     from './components/Contact'

gsap.registerPlugin(ScrollTrigger)

export const LenisContext = createContext(null)

const FRAME_COUNT = 120
const fp = (i) => `/frames-full/frame${String(i).padStart(3, '0')}.jpg`

function coverDraw(ctx, img, cw, ch) {
  if (!img?.naturalWidth) return
  const sc = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
  ctx.filter = 'brightness(1.15) contrast(1.1)'
  ctx.drawImage(
    img,
    (cw - img.naturalWidth  * sc) / 2,
    (ch - img.naturalHeight * sc) / 2,
    img.naturalWidth  * sc,
    img.naturalHeight * sc
  )
  ctx.filter = 'none'
}

export default function App() {
  const [loaderDone, setLoaderDone] = useState(false)
  const [lenis, setLenis] = useState(null)

  const canvasRef  = useRef()
  const framesRef  = useRef(new Array(FRAME_COUNT).fill(null))
  const readyRef   = useRef(false)
  const curIdxRef  = useRef(0)

  const progressRef   = useRef()
  const heroLayerRef  = useRef()
  const line1Ref      = useRef()
  const line2Ref      = useRef()
  const divRef        = useRef()
  const nightLayerRef = useRef()
  const nLine1Ref     = useRef()
  const nLine2Ref     = useRef()
  const nCreditRef    = useRef()
  const heroWrapperRef = useRef()

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
      const img = framesRef.current[curIdxRef.current]
      if (img?.naturalWidth) coverDraw(ctx, img, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const l = new Lenis({ lerp: 0.08, smoothWheel: true })
    setLenis(l)

    const ticker = (t) => l.raf(t * 1000)
    gsap.ticker.add(ticker)
    gsap.ticker.lagSmoothing(0)
    l.on('scroll', ScrollTrigger.update)

    // Build hero char spans
    const buildChars = (el, text) => {
      el.innerHTML = ''
      const spans = []
      Array.from(text).forEach(ch => {
        const s = document.createElement('span')
        s.className = 'char'
        s.style.cssText = 'display:inline-block;opacity:0;transform:translateY(70px)'
        s.textContent = ch === ' ' ? ' ' : ch
        el.appendChild(s)
        spans.push(s)
      })
      return spans
    }

    const buildWords = (el, text) => {
      el.innerHTML = ''
      const spans = []
      text.split(' ').forEach(w => {
        const s = document.createElement('span')
        s.className = 'word'
        s.style.cssText = 'display:inline-block;opacity:0;transform:translateY(30px);margin-right:0.3em'
        s.textContent = w
        el.appendChild(s)
        spans.push(s)
      })
      return spans
    }

    const chars1  = buildChars(line1Ref.current,  'NÃO É UM CARRO.')
    const chars2  = buildChars(line2Ref.current,  'É UMA DECISÃO.')
    const nWords1 = buildWords(nLine1Ref.current, 'Os que sabem,')
    const nWords2 = buildWords(nLine2Ref.current, 'escolhem diferente.')

    // Preload 120 frames
    const imgs = framesRef.current
    let loaded = 0

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image()
      const idx = i
      const done = () => {
        imgs[idx] = img
        loaded++
        if (loaded === 1 && img.naturalWidth > 0) {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          coverDraw(ctx, img, canvas.width, canvas.height)
        }
        if (loaded === FRAME_COUNT) readyRef.current = true
      }
      img.onload  = done
      img.onerror = done
      img.src = fp(i + 1)
    }

    const fadeRange = (p, enter, exit, fw = 0.04) => {
      if (p < enter || p > exit) return 0
      return Math.min(
        Math.min(1, (p - enter) / fw),
        Math.min(1, (exit - p)  / fw)
      )
    }

    // Canvas + opacity management via Lenis scroll
    let nw1Fired = false, nw2Fired = false, ncFired = false

    l.on('scroll', ({ scroll, limit }) => {
      const p = limit > 0 ? scroll / limit : 0

      if (progressRef.current) progressRef.current.style.width = (p * 100) + '%'

      // Canvas frames
      if (readyRef.current) {
        const fi = Math.min(FRAME_COUNT - 1, Math.floor(p * FRAME_COUNT))
        if (fi !== curIdxRef.current && imgs[fi]?.naturalWidth) {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          coverDraw(ctx, imgs[fi], canvas.width, canvas.height)
          curIdxRef.current = fi
        }
      }

      // Layer opacities
      if (heroLayerRef.current) {
        heroLayerRef.current.style.opacity = fadeRange(p, 0.15, 0.48, 0.05)
      }
      if (nightLayerRef.current) {
        nightLayerRef.current.style.opacity = fadeRange(p, 0.46, 0.65, 0.05)
      }

      // Night word animations
      if (p >= 0.49 && !nw1Fired) {
        nw1Fired = true
        gsap.to(nWords1, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.13 })
      }
      if (p >= 0.55 && !nw2Fired) {
        nw2Fired = true
        gsap.to(nWords2, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.13 })
      }
      if (p >= 0.61 && !ncFired && nCreditRef.current) {
        ncFired = true
        gsap.to(nCreditRef.current, { opacity: 1, duration: 0.8, ease: 'power2.out' })
      }
    })

    // Hero text triggers via ScrollTrigger — 35% and 55% of hero section (300vh)
    let c1Fired = false, divFired = false, c2Fired = false

    const heroST = ScrollTrigger.create({
      trigger: heroWrapperRef.current,
      start: 'top top',
      end: () => `+=${window.innerHeight * 3}`,
      onUpdate: (self) => {
        const hp = self.progress
        if (hp >= 0.35 && !c1Fired) {
          c1Fired = true
          gsap.fromTo(chars1,
            { opacity: 0, y: 70 },
            { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.04 }
          )
        }
        if (hp >= 0.55 && !divFired) {
          divFired = true
          gsap.fromTo(divRef.current,
            { width: '0px' },
            { width: '220px', duration: 1, ease: 'power3.out', delay: 0.2 }
          )
        }
        if (hp >= 0.55 && !c2Fired) {
          c2Fired = true
          gsap.fromTo(chars2,
            { opacity: 0, y: 70 },
            { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.04 }
          )
        }
      }
    })

    return () => {
      l.destroy()
      gsap.ticker.remove(ticker)
      window.removeEventListener('resize', resize)
      heroST.kill()
    }
  }, [])

  return (
    <LenisContext.Provider value={lenis}>
      {/* Fixed canvas — z:0 */}
      <canvas
        ref={canvasRef}
        style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100dvh', zIndex: 0, display: 'block' }}
      />

      {/* Gradient scrim — z:1 */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none',
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, transparent 30%, transparent 60%, rgba(0,0,0,0.4) 100%)',
        }}
      />

      {/* Grain — z:99 */}
      <div className="grain" aria-hidden="true" />

      {/* Scroll progress bar — z:9 */}
      <div
        ref={progressRef}
        style={{ position: 'fixed', top: 0, left: 0, height: '2px', width: '0%', background: 'var(--gold)', boxShadow: '0 0 8px var(--gold)', zIndex: 9, pointerEvents: 'none' }}
      />

      {/* Pill navbar — z:50 */}
      <Navbar />

      {/* Hero overlay — z:5, fades on scroll */}
      <HeroOverlay ready={loaderDone} />

      {/* Loader — z:1000 */}
      <Loader onComplete={() => setLoaderDone(true)} />

      {/* 600vh scroll container */}
      <div ref={heroWrapperRef} style={{ position: 'relative', height: '600vh', zIndex: 1 }}>
        <div style={{ position: 'sticky', top: 0, height: '100dvh', overflow: 'hidden' }}>

          {/* Hero text layer — 15%→48% */}
          <div ref={heroLayerRef} className="layer hero-text-layer" style={{ opacity: 0 }}>
            <div ref={line1Ref} className="hero-line" />
            <div ref={divRef}   className="hero-divider" />
            <div ref={line2Ref} className="hero-line" />
          </div>

          {/* Night text layer — 46%→65% */}
          <div ref={nightLayerRef} className="layer night-text-layer" style={{ opacity: 0 }}>
            <div ref={nLine1Ref} className="night-line" />
            <div ref={nLine2Ref} className="night-line" />
            <div ref={nCreditRef} className="night-credit" style={{ opacity: 0 }}>
              AutoDemonstração Setúbal · Desde 2012
            </div>
          </div>

          {/* Gallery — 62%→98% */}
          <Gallery />

          {/* Contact — 80%→100% */}
          <Contact />

        </div>
      </div>
    </LenisContext.Provider>
  )
}
