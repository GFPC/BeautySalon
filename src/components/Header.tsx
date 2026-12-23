import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDB } from '../lib/storage'

const NAV = [
  { id: 'services', label: 'Услуги' },
  { id: 'masters', label: 'Мастера' },
  { id: 'gallery', label: 'Атмосфера' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'contacts', label: 'Контакты' },
]

export default function Header() {
  const db = useDB()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const onHome = pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])

  const goTo = (id: string) => {
    setOpen(false)
    if (!onHome) {
      navigate('/')
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60)
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <header className={`hdr ${scrolled || !onHome ? 'hdr-solid' : ''}`}>
      <div className="container hdr-in">
        <Link to="/" className="brand" aria-label={db.settings.salonName}>
          <span className="brand-mark">B</span>
          <span className="brand-text">
            <strong>Beauty Free</strong>
            <em>салон красоты</em>
          </span>
        </Link>

        {onHome && (
          <nav className={`nav ${open ? 'nav-open' : ''}`}>
            {NAV.map((n) => (
              <button key={n.id} className="nav-link" onClick={() => goTo(n.id)}>{n.label}</button>
            ))}
          </nav>
        )}

        <div className="hdr-actions">
          <a className="hdr-phone" href={`tel:${db.settings.phone.replace(/[^\d+]/g, '')}`}>{db.settings.phone}</a>
          <Link to="/booking" className="btn btn-gold hdr-cta">Записаться</Link>
          {onHome && (
            <button className="burger" aria-label="Меню" onClick={() => setOpen((v) => !v)}>
              <span /><span /><span />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
