import { useContext, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { LenisContext } from '../App'

const SPECS = [
  '510 cv  ·  Motor Boxer 4.0L',
  '0–100 km/h em 3.4s',
  'Velocidade Máx. 318 km/h',
  'Porsche 911 GT3  ·  2024',
]

export default function HeroOverlay({ ready }) {
  const lenis = useContext(LenisContext)
  const overlayRef  = useRef()
  const eyebrowRef  = useRef()
  const headlineRef = useRef()
  const [specIdx, setSpecIdx] = useState(0)

  // Fade out via Lenis scroll: opacity 1 at scroll=0, opacity 0 at scroll = innerHeight * 0.20
  useEffect(() => {
    if (!lenis) return
    const onScroll = ({ scroll }) => {
      const progress = Math.min(scroll / (window.innerHeight * 0.20), 1)
      if (overlayRef.current) {
        overlayRef.current.style.opacity = String(1 - progress)
      }
    }
    lenis.on('scroll', onScroll)
    onScroll({ scroll: 0 })
    return () => lenis.off('scroll', onScroll)
  }, [lenis])

  // Animate in once loader done
  useEffect(() => {
    if (!ready) return
    gsap.fromTo(eyebrowRef.current,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', delay: 0.3 }
    )
    gsap.fromTo(headlineRef.current,
      { opacity: 0, y: 60 },
      { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: 0.5 }
    )
  }, [ready])

  // Cycle specs every 2s
  useEffect(() => {
    const id = setInterval(() => setSpecIdx(i => (i + 1) % SPECS.length), 2000)
    return () => clearInterval(id)
  }, [])

  return (
    <div
      ref={overlayRef}
      style={{
        position: 'fixed', top: 0, left: 0, width: '100%', height: '100dvh',
        zIndex: 5, pointerEvents: 'none',
        display: 'flex', flexDirection: 'column',
        alignItems: 'flex-start', justifyContent: 'center',
        textAlign: 'left', paddingLeft: '8vw',
      }}
    >
      {/* Eyebrow */}
      <div
        ref={eyebrowRef}
        style={{
          opacity: 0, fontSize: '11px', letterSpacing: '0.4em',
          textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)',
          marginBottom: '32px', fontFamily: 'var(--font-body)',
        }}
      >
        AUTODEMONSTRAÇÃO · SETÚBAL
      </div>

      {/* Main headline */}
      <div ref={headlineRef} style={{ opacity: 0 }}>
        <div
          style={{
            fontSize: 'clamp(64px, 9vw, 140px)', fontWeight: 800,
            fontFamily: 'var(--font-display)', fontStyle: 'normal',
            color: '#fff', lineHeight: 1, letterSpacing: '-0.02em',
          }}
        >
          Automóveis
        </div>
        <div
          style={{
            fontSize: 'clamp(64px, 9vw, 140px)', fontWeight: 700,
            fontFamily: 'var(--font-display)', fontStyle: 'normal',
            lineHeight: 1, letterSpacing: '-0.02em',
          }}
        >
          <span style={{ color: '#fff' }}>de </span>
          <span style={{ color: '#c9a84c' }}>Excepção</span>
        </div>
      </div>

      {/* Cycling spec text */}
      <div style={{ marginTop: '40px', height: '24px', position: 'relative' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={specIdx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            style={{
              fontSize: '12px', letterSpacing: '0.25em', textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.6)', fontWeight: 300, whiteSpace: 'nowrap',
            }}
          >
            {SPECS[specIdx]}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom-left: camera ID (semantic) */}
      <div style={{ position: 'absolute', bottom: '32px', left: '32px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.2)' }}>
          CAM-01 · AO VIVO
        </span>
      </div>
    </div>
  )
}
