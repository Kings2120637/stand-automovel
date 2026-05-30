import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

const CARD_WIDTHS = ['40vw', '22vw', '22vw', '16vw', '16vw']

const CARS = [
  { name: 'Porsche 911 GT3',   specs: '510 cv · 3.4s · 318 km/h', price: '€ 89.900',  img: 'https://d8j0ntlcm91z4.cloudfront.net/user_35FyiqIE49Z1uYEQ4bwzVj7BSl8/hf_20260529_151727_cc170268-397f-44e4-9579-bcdb3bde7b0f.png' },
  { name: 'BMW M5 Competition', specs: '625 cv · 3.3s · 305 km/h', price: '€ 142.500', img: '/cars/bmw.jpg' },
  { name: 'Mercedes AMG GT',    specs: '585 cv · 3.2s · 316 km/h', price: '€ 98.200',  img: '/cars/mercedes.jpg' },
  { name: 'Audi RS6 Avant',     specs: '600 cv · 3.4s · 305 km/h', price: '€ 112.000', img: '/cars/audi.jpg' },
  { name: 'Ferrari 488 GTB',    specs: '670 cv · 3.0s · 330 km/h', price: '€ 195.000', img: '/cars/ferrari.jpg' },
]

function CarCard({ car, index }) {
  const cardRef = useRef()

  const onMove = (e) => {
    const el   = cardRef.current
    const rect = el.getBoundingClientRect()
    const x    = (e.clientX - rect.left) / rect.width  - 0.5
    const y    = (e.clientY - rect.top)  / rect.height - 0.5
    gsap.to(el, { rotateY: x * 12, rotateX: -y * 12, duration: 0.35, ease: 'power2.out', transformPerspective: 900 })
  }
  const onLeave = () => {
    gsap.to(cardRef.current, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power2.out' })
  }

  return (
    <div
      ref={cardRef}
      className="car-card"
      style={{ flex: `0 0 ${CARD_WIDTHS[index] || '22%'}` }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="card-img">
        {car.img
          ? <img src={car.img} alt={car.name} onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.parentNode.innerHTML = '<div class="card-placeholder"><svg width="56" height="28" viewBox="0 0 80 40" fill="none"><path d="M8 28 Q10 20 20 18 L28 14 Q35 10 42 10 L56 10 Q64 10 68 16 L72 22 Q76 24 76 28 L76 32 Q76 34 74 34 L66 34 Q66 40 60 40 Q54 40 54 34 L26 34 Q26 40 20 40 Q14 40 14 34 L8 34 Q6 34 6 32 Z" fill="rgba(201,168,76,0.15)" stroke="rgba(201,168,76,0.25)" strokeWidth="0.5" /></svg></div>' }} />
          : (
            <div className="card-placeholder">
              <svg width="56" height="28" viewBox="0 0 80 40" fill="none">
                <path d="M8 28 Q10 20 20 18 L28 14 Q35 10 42 10 L56 10 Q64 10 68 16 L72 22 Q76 24 76 28 L76 32 Q76 34 74 34 L66 34 Q66 40 60 40 Q54 40 54 34 L26 34 Q26 40 20 40 Q14 40 14 34 L8 34 Q6 34 6 32 Z"
                  fill="rgba(201,168,76,0.15)" stroke="rgba(201,168,76,0.25)" strokeWidth="0.5" />
              </svg>
            </div>
          )
        }
      </div>
      <div className="card-body">
        <div className="card-name">{car.name}</div>
        <div className="card-specs">{car.specs}</div>
        <div className="card-price">{car.price}</div>
        <button className="card-btn">Ver Detalhes</button>
      </div>
    </div>
  )
}

export default function Gallery() {
  const containerRef = useRef()
  const titleRef     = useRef()
  const trackRef     = useRef()

  useEffect(() => {
    const allCards = trackRef.current?.querySelectorAll('.car-card')
    if (allCards?.length) {
      gsap.set(Array.from(allCards), { opacity: 0, y: 30 })
    }

    let titleFired = false
    let cardsFired = false

    const getMaxPan = () => {
      if (!trackRef.current) return 0
      const trackWidth = trackRef.current.scrollWidth
      const viewportWidth = window.innerWidth
      return -Math.max(0, trackWidth - viewportWidth + (viewportWidth * 0.1))
    }

    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress

        // Visibility: 0.60 → 0.88 — exits before Contact (0.80+) fully covers it
        let opacity = 0
        let ty = 50
        if (p >= 0.60 && p <= 0.88) {
          const enter = Math.min(1, (p - 0.60) / 0.05)
          const exit  = p > 0.80 ? Math.max(0, (0.88 - p) / 0.08) : 1
          opacity = Math.min(enter, exit)
          ty      = (1 - enter) * 50
        }
        if (containerRef.current) {
          containerRef.current.style.opacity   = opacity
          containerRef.current.style.transform = `translateY(${ty}px)`
        }

        // Title underline
        if (p >= 0.63 && !titleFired) {
          titleFired = true
          if (titleRef.current) titleRef.current.classList.add('lit')
        }

        // Cards fade in
        if (p >= 0.65 && !cardsFired) {
          cardsFired = true
          const cards = trackRef.current?.querySelectorAll('.car-card')
          if (cards?.length) {
            gsap.to(Array.from(cards), {
              opacity: 1, y: 0,
              duration: 0.8, ease: 'power3.out', stagger: 0.1,
            })
          }
        }

        // Horizontal pan: 0.65 → 0.78 — completes before Contact appears at 0.80
        // Then hold at max so all cards stay in view while gallery cross-fades with Contact
        if (trackRef.current) {
          if (p >= 0.65 && p <= 0.78) {
            const panP = (p - 0.65) / (0.78 - 0.65)
            gsap.set(trackRef.current, { x: panP * getMaxPan() })
          } else if (p > 0.78) {
            gsap.set(trackRef.current, { x: getMaxPan() })
          } else {
            gsap.set(trackRef.current, { x: 0 })
          }
        }
      }
    })

    ScrollTrigger.refresh()
    console.log('[Gallery ScrollTriggers]', ScrollTrigger.getAll())

    return () => st.kill()
  }, [])

  return (
    <div
      ref={containerRef}
      className="layer layer-interactive gallery-layer"
      style={{ opacity: 0, transform: 'translateY(50px)' }}
      id="gallery"
    >
      <div className="gallery-inner">
        <div className="gallery-header">
          <h2 ref={titleRef} className="gallery-title">A Colecção</h2>
        </div>
        <div ref={trackRef} className="gallery-track" style={{ display: 'flex', width: 'max-content', minWidth: '100%' }}>
          {CARS.map((car, i) => <CarCard key={car.name} car={car} index={i} />)}
        </div>
      </div>
    </div>
  )
}
