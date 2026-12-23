import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDB } from '../lib/storage'

const IMG = {
  hero: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1800&q=80',
  about: 'https://images.unsplash.com/photo-1600334129128-685c5582fd35?auto=format&fit=crop&w=1200&q=80',
  about2: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&w=900&q=80',
}

const GALLERY = [
  'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1620733723572-11c53f73a416?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1552693673-1bf958298935?auto=format&fit=crop&w=700&q=80',
]

const REVIEWS = [
  { name: 'Ольга', text: 'Хожу на массаж к Елене уже полгода. Спина перестала болеть, а после сеанса — ощущение полёта. Очень чисто и уютно.', service: 'Классический массаж спины' },
  { name: 'Марина', text: 'Брала SPA-программу «Релакс» — это два часа полного перезагрузки. Записалась онлайн за минуту, без звонков и ожидания.', service: 'SPA-программа «Релакс»' },
  { name: 'Екатерина', text: 'Чистка лица у Анны — аккуратно и без боли. Кожа сияет уже вторую неделю, обязательно приду ещё.', service: 'Чистка лица ультразвуковая' },
]

export default function Home() {
  const db = useDB()
  const { settings } = db
  const services = db.services.filter((s) => s.active)
  const categories = Array.from(new Set(services.map((s) => s.category)))
  const [tab, setTab] = useState(categories[0] ?? '')
  const shown = services.filter((s) => s.category === tab)

  useEffect(() => {
    if (!categories.includes(tab)) setTab(categories[0] ?? '')
  }, [categories, tab])

  return (
    <main>
      {/* HERO */}
      <section className="hero" id="top">
        <div className="hero-bg" style={{ backgroundImage: `url(${IMG.hero})` }} />
        <div className="hero-veil" />
        <div className="container hero-in">
          <p className="hero-eyebrow">Салон красоты · массаж · СПА · косметология</p>
          <h1 className="hero-title">
            Красота, которая<br />дарит <em>свободу</em>
          </h1>
          <p className="hero-sub">
            Свободный Beauty Free — пространство, где о вас позаботятся. Ручной массаж,
            СПА-процедуры и косметология в атмосфере тишины и уюта.
          </p>
          <div className="hero-actions">
            <Link to="/booking" className="btn btn-gold">Записаться онлайн</Link>
            <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="btn btn-hero-ghost">
              {settings.phone}
            </a>
          </div>
          <div className="hero-stats">
            <div><strong>6</strong><span>дней в неделю</span></div>
            <div><strong>3</strong><span>направления ухода</span></div>
            <div><strong>24/7</strong><span>онлайн-запись</span></div>
            <div><strong>100%</strong><span>ручной массаж</span></div>
          </div>
        </div>
        <div className="hero-spacer">
          <span className="hero-line" />
          <span>листайте вниз</span>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => (
            <div className="marquee-row" key={k}>
              <span>Ручной массаж</span><i>✦</i>
              <span>СПА-процедуры</span><i>✦</i>
              <span>Косметология</span><i>✦</i>
              <span>Забота о теле</span><i>✦</i>
              <span>Тишина и уют</span><i>✦</i>
            </div>
          ))}
        </div>
      </div>

      {/* SERVICES */}
      <section className="section" id="services">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Услуги и цены</span>
            <h2>Выберите заботу<br />по своему желанию</h2>
            <p>Каждая процедура — это время, посвящённое только вам. Прозрачные цены, понятные цены и честная длительность.</p>
          </div>

          <div className="tabs" role="tablist">
            {categories.map((c) => (
              <button
                key={c}
                role="tab"
                aria-selected={tab === c}
                className={`tab ${tab === c ? 'tab-active' : ''}`}
                onClick={() => setTab(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="svc-grid">
            {shown.map((s) => (
              <article className="svc-card" key={s.id}>
                {s.popular && <span className="svc-badge">Хит</span>}
                <span className="svc-cat">{s.category}</span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <div className="svc-foot">
                  <div className="svc-meta">
                    <strong>{s.price.toLocaleString('ru-RU')} ₽</strong>
                    <span>{s.duration} мин</span>
                  </div>
                  <Link to={`/booking?service=${s.id}`} className="svc-link">Записаться →</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="about">
        <div className="container about-in">
          <div className="about-media">
            <img src={IMG.about} alt="СПА-процедура в салоне" loading="lazy" />
            <img className="about-media-2" src={IMG.about2} alt="Массаж" loading="lazy" />
            <div className="about-badge">
              <strong>Beauty Free</strong>
              <span>ваше время для себя</span>
            </div>
          </div>
          <div className="about-copy">
            <span className="eyebrow">О салоне</span>
            <h2>Место, куда хочется<br />возвращаться</h2>
            <p>
              Мы создали салон в Свободном, чтобы у вас появилось место для отдыха от суеты.
              Мягкий свет, спокойная музыка и мастера, которые действительно любят своё дело.
            </p>
            <ul className="about-list">
              <li>Сертифицированные мастера с опытом</li>
              <li>Только сертифицированные средства и масла</li>
              <li>Индивидуальный подход и никакой спешки</li>
              <li>Удобная онлайн-запись круглосуточно</li>
            </ul>
            <Link to="/booking" className="btn btn-primary">Выбрать время</Link>
          </div>
        </div>
      </section>

      {/* MASTERS */}
      <section className="section" id="masters">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Наши мастера</span>
            <h2>Люди, которым<br />хочется доверить себя</h2>
          </div>
          <div className="masters">
            {db.masters.filter((m) => m.active).map((m, i) => (
              <article className="master" key={m.id}>
                <div className="master-avatar">{m.name.charAt(0)}</div>
                <div>
                  <h3>{m.name}</h3>
                  <p className="master-role">{m.role}</p>
                  <div className="master-tags">
                    {m.categories.map((c) => <span key={c}>{c}</span>)}
                  </div>
                </div>
                <span className="master-num">0{i + 1}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="section gallery-section" id="gallery">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Атмосфера</span>
            <h2>Тишина, свет и ощущение покоя</h2>
          </div>
        </div>
        <div className="gallery">
          {GALLERY.map((src, i) => (
            <figure className={`gal-item gal-${i}`} key={src}>
              <img src={src} alt="Атмосфера салона" loading="lazy" />
            </figure>
          ))}
        </div>
      </section>

      {/* REVIEWS */}
      <section className="section reviews-section" id="reviews">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Отзывы</span>
            <h2>Что говорят наши гостьи</h2>
          </div>
        </div>
        <div className="reviews">
          {REVIEWS.map((r, i) => (
            <article className="review" key={r.name}>
              <span className="review-quote">“</span>
              <p>{r.text}</p>
              <footer>
                <strong>{r.name}</strong>
                <span>{r.service}</span>
              </footer>
              <span className="review-num">0{i + 1}</span>
            </article>
          ))}
        </div>
      </section>

      {/* CTA + CONTACTS */}
      <section className="cta" id="contacts">
        <div className="container cta-in">
          <div>
            <span className="eyebrow">Запись</span>
            <h2>Подарите себе<br />час тишины</h2>
            <p>Запишитесь онлайн за минуту — мы перезвоним, чтобы подтвердить время.</p>
            <Link to="/booking" className="btn btn-gold">Записаться онлайн</Link>
          </div>
          <div className="cta-info">
            <div>
              <span className="eyebrow">Телефон</span>
              <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}>{settings.phone}</a>
            </div>
            <div>
              <span className="eyebrow">Адрес</span>
              <span>{settings.address}</span>
            </div>
            <div>
              <span className="eyebrow">Часы работы</span>
              <span>{settings.openHour}:00 — {settings.closeHour}:00 · Пн–Сб</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
