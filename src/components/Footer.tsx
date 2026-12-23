import { Link } from 'react-router-dom'
import { useDB } from '../lib/storage'

export default function Footer() {
  const { settings } = useDB()
  const [openH, closeH] = [settings.openHour, settings.closeHour]

  return (
    <footer className="ftr">
      <div className="container ftr-in">
        <div className="ftr-brand">
          <div className="brand-mark brand-mark-light">B</div>
          <strong>{settings.salonName}</strong>
          <p>Место, где вы можете быть свободны и отдыхать от суеты.</p>
        </div>
        <div className="ftr-col">
          <span className="eyebrow">Контакты</span>
          <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>{settings.phone}</a>
          <span>{settings.address}</span>
        </div>
        <div className="ftr-col">
          <span className="eyebrow">Часы работы</span>
          <span>{openH}:00 — {closeH}:00</span>
          <span>Пн–Сб · воскресенье — выходной</span>
        </div>
        <div className="ftr-col">
          <span className="eyebrow">Клиентам</span>
          <Link to="/booking">Онлайн-запись</Link>
          <Link to="/admin">Кабинет администратора</Link>
        </div>
      </div>
      <div className="container ftr-bottom">
        <span>© {new Date().getFullYear()} {settings.salonName}</span>
        <span>Красота · Забота · Свобода</span>
      </div>
    </footer>
  )
}
