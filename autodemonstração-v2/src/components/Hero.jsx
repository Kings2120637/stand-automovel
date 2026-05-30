import { useEffect, useRef } from 'react'
import gsap from 'gsap'

const FRAME_COUNT = 80
const fp = (i) => `/frames/frame${String(i).padStart(3, '0')}.jpg`

function coverDraw(ctx, img, cw, ch) {
  if (!img?.naturalWidth) return
  const sc = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
  ctx.drawImage(img,
    (cw - img.naturalWidth  * sc) / 2,
    (ch - img.naturalHeight * sc) / 2,
    img.naturalWidth  * sc,
    img.naturalHeight * sc
  )
}

function sectionProgress(el) {
  const rect = el.getBoundingClientRect()
  const dist = el.offsetHeight - window.innerHeight
  return dist > 0 ? Math.min(1, Math.max(0, -rect.top / dist)) : 0
}

export default function Hero() {
  const wrapRef    = useRef()
  const canvasRef  = useRef()
  const overlayRef = useRef()
  const fillRef    = useRef()
  const line1Ref   = useRef()
  const line2Ref   = useRef()
  const divRef     = useRef()
  const arrowRef   = useRef()
  const framesRef  = useRef([])
  const readyRef   = useRef(false)
  const idxRef     = useRef(0)

  useEffect(() => {
    const canvas  = canvasRef.current
    const ctx     = canvas.getContext('2d')
    const wrapper = wrapRef.current

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
      const img = framesRef.current[idxRef.current]
      if (img?.naturalWidth) coverDraw(ctx, img, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    // Build char spans
    const buildChars = (el, text) => {
      el.innerHTML = ''
      return Array.from(text).map(ch => {
        const s = document.createElement('span')
        s.className = 'char'
        s.style.cssText = 'display:inline-block;opacity:0;transform:translateY(60px)'
        s.textContent = ch === ' ' ? ' ' : ch
        el.appendChild(s)
        return s
      })
    }
    const chars1 = buildChars(line1Ref.current, 'NÃO É UM CARRO.')
    const chars2 = buildChars(line2Ref.current, 'É UMA DECISÃO.')

    // Preload
    let loaded = 0, firstPainted = false
    framesRef.current = new Array(FRAME_COUNT).fill(null)

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image()
      const idx = i
      const done = () => {
        framesRef.current[idx] = img
        loaded++
        if (fillRef.current) fillRef.current.style.width = (loaded / FRAME_COUNT * 100) + '%'
        if (!firstPainted && img.naturalWidth > 0) {
          firstPainted = true
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          coverDraw(ctx, img, canvas.width, canvas.height)
        }
        if (loaded === FRAME_COUNT) {
          readyRef.current = true
          if (overlayRef.current) {
            overlayRef.current.style.opacity = '0'
            setTimeout(() => { if (overlayRef.current) overlayRef.current.style.display = 'none' }, 800)
          }
        }
      }
      img.onload = done; img.onerror = done
      img.src = fp(i + 1)
    }

    // Anim state
    let line1Fired = false, line2Fired = false, rafId

    const tick = () => {
      if (readyRef.current && wrapper) {
        const p  = sectionProgress(wrapper)
        const fi = Math.min(FRAME_COUNT - 1, Math.floor(p * FRAME_COUNT))
        if (fi !== idxRef.current && framesRef.current[fi]?.naturalWidth) {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          coverDraw(ctx, framesRef.current[fi], canvas.width, canvas.height)
          idxRef.current = fi
        }

        if (p >= 0.35 && !line1Fired) {
          line1Fired = true
          gsap.to(chars1, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.03 })
          gsap.to(divRef.current, { width: '240px', duration: 0.9, ease: 'power3.out', delay: 0.15 })
        }
        if (p >= 0.55 && !line2Fired) {
          line2Fired = true
          gsap.to(chars2, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.03 })
        }
        if (arrowRef.current) {
          arrowRef.current.style.opacity = p >= 0.9 ? String(Math.min(1, (p - 0.9) / 0.06)) : '0'
        }
      }
      rafId = requestAnimationFrame(tick)
    }
    tick()

    return () => { cancelAnimationFrame(rafId); window.removeEventListener('resize', resize) }
  }, [])

  return (
    <div ref={wrapRef} className="scrub-wrapper" style={{ height: '300vh' }}>
      <div className="scrub-sticky">
        <canvas ref={canvasRef} className="scrub-canvas" />

        <div ref={overlayRef} className="scrub-load-overlay">
          <span className="scrub-load-label">A preparar</span>
          <div className="scrub-load-track">
            <div ref={fillRef} className="scrub-load-fill" />
          </div>
        </div>

        <div className="scrub-vignette" />

        <div className="hero-text-layer">
          <div ref={line1Ref} className="hero-line" />
          <div ref={divRef}   className="hero-divider" />
          <div ref={line2Ref} className="hero-line" />
        </div>

        <div ref={arrowRef} className="hero-arrow" style={{ opacity: 0 }}>
          <div className="arrow-line" />
          <span>Continuar</span>
        </div>
      </div>
    </div>
  )
}
