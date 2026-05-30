import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function Loader({ onComplete }) {
  const wrapRef    = useRef()
  const circleRef  = useRef()
  const counterRef = useRef()
  const barRef     = useRef()

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete() {
        gsap.to(wrapRef.current, {
          opacity: 0, duration: 0.6,
          onComplete() {
            if (wrapRef.current) wrapRef.current.style.display = 'none'
            onComplete?.()
          }
        })
      }
    })

    tl
      .to(circleRef.current, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }, 0)
      .to({}, {
        duration: 2.2,
        onUpdate() {
          const p = Math.round(this.progress() * 100)
          if (counterRef.current) counterRef.current.textContent = String(p).padStart(2, '0')
          if (barRef.current)     barRef.current.style.width = p + '%'
        }
      }, 0)
      .to({}, { duration: 0.3 })

    return () => tl.kill()
  }, [onComplete])

  return (
    <div ref={wrapRef} className="loader-wrap">
      <div className="loader-ring-wrap">
        <svg width="120" height="120" viewBox="0 0 120 120" style={{ position: 'absolute', inset: 0 }}>
          <circle
            ref={circleRef}
            cx="60" cy="60" r="54"
            fill="none" stroke="#c9a84c" strokeWidth="0.8"
            strokeDasharray="339.3" strokeDashoffset="339.3"
            transform="rotate(-90 60 60)"
          />
        </svg>
        <span className="loader-monogram">AD</span>
      </div>
      <div ref={counterRef} className="loader-counter">00</div>
      <div className="loader-bar-track">
        <div ref={barRef} className="loader-bar" />
      </div>
    </div>
  )
}
