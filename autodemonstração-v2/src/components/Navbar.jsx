import { useContext, useEffect, useState } from 'react'
import { LenisContext } from '../App'

const LINKS = [
  { label: 'Início',    href: '#'        },
  { label: 'Colecção', href: '#gallery'  },
  { label: 'Contacto', href: '#contact'  },
]

export default function Navbar() {
  const lenis = useContext(LenisContext)
  const [active,   setActive]   = useState('Início')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!lenis) return
    const onScroll = ({ scroll }) => setScrolled(scroll > 80)
    lenis.on('scroll', onScroll)
    return () => lenis.off('scroll', onScroll)
  }, [lenis])

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
      display: 'flex', justifyContent: 'center', paddingTop: '20px',
      pointerEvents: 'none',
    }}>
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: '4px',
        borderRadius: '999px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        padding: '8px',
        boxShadow: scrolled ? '0 8px 32px rgba(0,0,0,0.4)' : 'none',
        transition: 'box-shadow 0.3s ease',
        pointerEvents: 'auto',
      }}>

        {/* Logo circle */}
        <div style={{
          width: '36px', height: '36px', borderRadius: '50%',
          border: '1.5px solid #c9a84c', background: '#0a0a0a',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontWeight: 700,
            color: '#c9a84c', fontSize: '13px', lineHeight: 1,
          }}>AD</span>
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', margin: '0 4px', flexShrink: 0 }} />

        {/* Nav links */}
        {LINKS.map(link => {
          const isActive = active === link.label
          return (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setActive(link.label)}
              style={{
                fontSize: '12px', padding: '6px 16px', borderRadius: '999px',
                color: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
                background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                textDecoration: 'none', whiteSpace: 'nowrap', cursor: 'pointer',
                transition: 'color 0.2s, background 0.2s',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.color = '#fff'
                  e.currentTarget.style.background = 'rgba(255,255,255,0.08)'
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.color = 'rgba(255,255,255,0.5)'
                  e.currentTarget.style.background = 'transparent'
                }
              }}
            >
              {link.label}
            </a>
          )
        })}

        {/* Divider */}
        <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', margin: '0 4px', flexShrink: 0 }} />

        {/* CTA button */}
        <a
          href="#contact"
          onClick={() => setActive('Contacto')}
          style={{
            fontSize: '12px', padding: '6px 16px', borderRadius: '999px',
            border: '1px solid rgba(255,255,255,0.2)',
            color: 'rgba(255,255,255,0.7)',
            textDecoration: 'none', whiteSpace: 'nowrap',
            transition: 'color 0.2s, border-color 0.2s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color       = '#c9a84c'
            e.currentTarget.style.borderColor = '#c9a84c'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color       = 'rgba(255,255,255,0.7)'
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'
          }}
        >
          Contactar ↗
        </a>

      </div>
    </div>
  )
}
