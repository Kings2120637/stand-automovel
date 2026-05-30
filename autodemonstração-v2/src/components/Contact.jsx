import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'

const MARQUEE_TEXT = 'AUTODEMONSTRAÇÃO SETÚBAL  ·  PORSCHE 911 GT3  ·  €89.900  ·  DISPONÍVEL  ·  '

export default function Contact() {
  const containerRef = useRef()
  const titleRef     = useRef()
  const btnRef       = useRef()
  const marqueeRef   = useRef()

  const [status,   setStatus]   = useState('idle')
  const [errors,   setErrors]   = useState({})
  const [formData, setFormData] = useState({ nome: '', telefone: '', mensagem: '' })

  const validate = () => {
    const errs = {}
    if (!formData.nome.trim())      errs.nome      = 'Campo obrigatório'
    if (!formData.telefone.trim())  errs.telefone  = 'Campo obrigatório'
    if (!formData.mensagem.trim())  errs.mensagem  = 'Campo obrigatório'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setStatus('loading')
    setErrors({})
    await new Promise(r => setTimeout(r, 1500))
    setStatus('success')
  }

  const handleChange = (field) => (e) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  useEffect(() => {
    // GSAP marquee — infinite leftward scroll
    if (marqueeRef.current) {
      gsap.to(marqueeRef.current, {
        xPercent: -50,
        duration: 30,
        ease: 'none',
        repeat: -1,
      })
    }

    let titleFired = false

    const buildAndAnimateTitle = () => {
      const el   = titleRef.current
      const text = 'FALA CONNOSCO'
      el.innerHTML = ''
      const innerSpans = []

      Array.from(text).forEach(ch => {
        const wrap = document.createElement('span')
        wrap.className = 'char-wrap'
        if (ch === ' ') {
          wrap.style.cssText = 'display:inline-block;width:0.4em'
        } else {
          const inner = document.createElement('span')
          inner.className = 'char'
          inner.textContent = ch
          wrap.appendChild(inner)
          innerSpans.push(inner)
        }
        el.appendChild(wrap)
      })

      gsap.to(innerSpans, { y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.05 })
    }

    // Replace RAF polling with GSAP ScrollTrigger
    const st = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        const p = self.progress

        // Visible 0.80 → 1.0
        let opacity = 0
        let ty = 50
        if (p >= 0.80) {
          const enter = Math.min(1, (p - 0.80) / 0.06)
          opacity = enter
          ty      = (1 - enter) * 50
        }
        if (containerRef.current) {
          containerRef.current.style.opacity   = opacity
          containerRef.current.style.transform = `translateY(${ty}px)`
        }

        if (p >= 0.83 && !titleFired) {
          titleFired = true
          buildAndAnimateTitle()
        }
      }
    })

    // Magnetic button
    const btn = btnRef.current
    if (!btn) return () => st.kill()

    const onMove = (e) => {
      const rect = btn.getBoundingClientRect()
      const x    = e.clientX - rect.left - rect.width  / 2
      const y    = e.clientY - rect.top  - rect.height / 2
      gsap.to(btn, { x: x * 0.28, y: y * 0.28, duration: 0.3, ease: 'power2.out' })
    }
    const onLeave = () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
    }
    btn.addEventListener('mousemove',  onMove)
    btn.addEventListener('mouseleave', onLeave)

    return () => {
      st.kill()
      btn.removeEventListener('mousemove',  onMove)
      btn.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="layer layer-interactive contact-layer"
      style={{ opacity: 0, transform: 'translateY(50px)' }}
      id="contact"
    >
      {/* Marquee strip */}
      <div className="contact-marquee-wrap">
        <div ref={marqueeRef} className="marquee-track">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="marquee-item">{MARQUEE_TEXT}</span>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="contact-inner">
        <div>
          <h2 ref={titleRef} className="contact-title" />
          <a href="tel:+351265000000" className="contact-phone">+351 265 000 000</a>
          <div className="contact-detail">
            <a href="mailto:info@autodemonstracao.pt">info@autodemonstracao.pt</a><br />
            Av. Luísa Todi, 123<br />
            2900-461 Setúbal, Portugal
          </div>
        </div>

        {status === 'success' ? (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <p className="form-success">Mensagem enviada. Entraremos em contacto.</p>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label>Nome</label>
              <input
                type="text"
                placeholder="O seu nome"
                value={formData.nome}
                onChange={handleChange('nome')}
              />
              {errors.nome && <p className="form-error">{errors.nome}</p>}
            </div>
            <div className="form-field">
              <label>Telefone</label>
              <input
                type="tel"
                placeholder="+351 9xx xxx xxx"
                value={formData.telefone}
                onChange={handleChange('telefone')}
              />
              {errors.telefone && <p className="form-error">{errors.telefone}</p>}
            </div>
            <div className="form-field">
              <label>Mensagem</label>
              <textarea
                placeholder="Como podemos ajudar?"
                value={formData.mensagem}
                onChange={handleChange('mensagem')}
              />
              {errors.mensagem && <p className="form-error">{errors.mensagem}</p>}
            </div>
            <button
              ref={btnRef}
              className="form-submit"
              type="submit"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'A enviar...' : 'Enviar Mensagem'}
            </button>
          </form>
        )}
      </div>

      <div className="site-footer">
        <p>© 2026 AutoDemonstração Setúbal. Todos os direitos reservados.</p>
      </div>
    </div>
  )
}
