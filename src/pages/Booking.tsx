import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useDB, setDB, uid } from '../lib/storage'
import { assignMaster, daySlots, isWorkingDay, mastersForService, MAX_DAYS_AHEAD } from '../lib/booking'
import { addDays, dayNumber, formatDate, formatDuration, formatPrice, isPhoneValid, todayISO, weekdayShort, formatPhone } from '../lib/format'
import type { Booking } from '../lib/types'

type Step = 1 | 2 | 3 | 4

export default function BookingPage() {
  const db = useDB()
  const [params] = useSearchParams()
  const services = db.services.filter((s) => s.active)
  const categories = useMemo(() => Array.from(new Set(services.map((s) => s.category))), [services])

  const [step, setStep] = useState<Step>(1)
  const [cat, setCat] = useState(categories[0] ?? '')
  const [serviceId, setServiceId] = useState<string>('')
  const [masterId, setMasterId] = useState<string>('any')
  const [date, setDate] = useState<string>(todayISO())
  const [time, setTime] = useState<string>('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [created, setCreated] = useState<Booking | null>(null)

  useEffect(() => {
    const pre = params.get('service')
    if (pre) {
      const s = db.services.find((x) => x.id === pre && x.active)
      if (s) {
        setServiceId(s.id)
        setCat(s.category)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const service = services.find((s) => s.id === serviceId) ?? null
  const masters = service ? mastersForService(db, service) : []

  const days = useMemo(() => {
    const arr: string[] = []
    let d = todayISO()
    for (let i = 0; i <= MAX_DAYS_AHEAD; i++) {
      if (isWorkingDay(db, d)) arr.push(d)
      d = addDays(d, 1)
    }
    return arr
  }, [db])

  const slots = useMemo(() => {
    if (!service || !date) return []
    const base = daySlots(db, date, service, masterId)
    if (date !== todayISO()) return base
    const now = new Date()
    const nowMin = now.getHours() * 60 + now.getMinutes() + 30
    return base.filter((t) => {
      const [h, m] = t.split(':').map(Number)
      return h * 60 + m >= nowMin
    })
  }, [db, service, date, masterId])

  useEffect(() => { setTime('') }, [date, masterId, serviceId])

  const pickService = (id: string) => {
    setServiceId(id)
    setMasterId('any')
    setError('')
  }

  const canNext1 = Boolean(service)
  const canNext2 = Boolean(time)

  const submit = () => {
    if (!service) return
    if (name.trim().length < 2) return setError('Укажите имя — минимум 2 символа')
    if (!isPhoneValid(phone)) return setError('Введите телефон полностью: +7 (XXX) XXX-XX-XX')
    const master = assignMaster(db, date, time, service, masterId)
    if (!master) return setError('Это время только что заняли. Выберите другое, пожалуйста.')
    const booking: Booking = {
      id: uid('b'),
      serviceId: service.id,
      masterId: master.id,
      date,
      time,
      duration: service.duration,
      name: name.trim(),
      phone,
      comment: comment.trim() || undefined,
      status: 'new',
      createdAt: Date.now(),
      source: 'site',
    }
    setDB((prev) => ({ ...prev, bookings: [...prev.bookings, booking] }))
    setCreated(booking)
    setError('')
    setStep(4)
  }

  const reset = () => {
    setServiceId('')
    setMasterId('any')
    setDate(todayISO())
    setTime('')
    setName('')
    setPhone('')
    setComment('')
    setCreated(null)
    setError('')
    setStep(1)
  }

  return (
    <main className="bk">
      <div className="container">
        <div className="bk-head">
          <span className="eyebrow">Онлайн-запись</span>
          <h1>Запишитесь на процедуру</h1>
          <p>Выберите услугу, удобное время и оставьте контакты — мы подтвердим запись звонком.</p>
        </div>

        <ol className="steps">
          {['Услуга', 'Время', 'Контакты', 'Готово'].map((label, i) => (
            <li key={label} className={`step ${step === i + 1 ? 'step-active' : ''} ${step > i + 1 ? 'step-done' : ''}`}>
              <span className="step-num">{step > i + 1 ? '✓' : i + 1}</span>
              <span className="step-label">{label}</span>
            </li>
          ))}
        </ol>

        {step === 1 && (
          <section className="panel">
            <div className="tabs">
              {categories.map((c) => (
                <button key={c} className={`tab ${cat === c ? 'tab-active' : ''}`} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
            <div className="pick-grid">
              {services.filter((s) => s.category === cat).map((s) => (
                <button
                  key={s.id}
                  className={`pick ${serviceId === s.id ? 'pick-on' : ''}`}
                  onClick={() => pickService(s.id)}
                  aria-pressed={serviceId === s.id}
                >
                  <div className="pick-top">
                    <h3>{s.title}</h3>
                    {s.popular && <span className="svc-badge">Хит</span>}
                  </div>
                  <p>{s.description}</p>
                  <div className="pick-meta">
                    <strong>{formatPrice(s.price)}</strong>
                    <span>{formatDuration(s.duration)}</span>
                  </div>
                </button>
              ))}
            </div>
            <div className="panel-foot">
              <span className="panel-sum">{service ? `${service.title} · ${formatPrice(service.price)}` : 'Выберите услугу'}</span>
              <button className="btn btn-primary" disabled={!canNext1} onClick={() => setStep(2)}>Далее →</button>
            </div>
          </section>
        )}

        {step === 2 && service && (
          <section className="panel">
            <div className="bk-block">
              <h3 className="bk-label">Мастер</h3>
              <div className="chip-row">
                <button className={`chip ${masterId === 'any' ? 'chip-on' : ''}`} onClick={() => setMasterId('any')}>Любой мастер</button>
                {masters.map((m) => (
                  <button key={m.id} className={`chip ${masterId === m.id ? 'chip-on' : ''}`} onClick={() => setMasterId(m.id)}>
                    {m.name} <em>{m.role}</em>
                  </button>
                ))}
              </div>
            </div>

            <div className="bk-block">
              <h3 className="bk-label">Дата</h3>
              <div className="dates">
                {days.slice(0, 21).map((d) => (
                  <button key={d} className={`date ${date === d ? 'date-on' : ''}`} onClick={() => setDate(d)}>
                    <span>{weekdayShort(d)}</span>
                    <strong>{dayNumber(d)}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="bk-block">
              <h3 className="bk-label">Время · {formatDate(date)}</h3>
              {slots.length ? (
                <div className="slots">
                  {slots.map((t) => (
                    <button key={t} className={`slot ${time === t ? 'slot-on' : ''}`} onClick={() => setTime(t)}>{t}</button>
                  ))}
                </div>
              ) : (
                <p className="empty">На эту дату свободного времени нет. Попробуйте другую дату или другого мастера.</p>
              )}
            </div>

            <div className="panel-foot">
              <button className="btn btn-ghost" onClick={() => setStep(1)}>← Назад</button>
              <span className="panel-sum">{time ? `${formatDate(date)} в ${time}` : 'Выберите время'}</span>
              <button className="btn btn-primary" disabled={!canNext2} onClick={() => setStep(3)}>Далее →</button>
            </div>
          </section>
        )}

        {step === 3 && service && (
          <section className="panel">
            <div className="form-grid">
              <label className="field">
                <span>Ваше имя *</span>
                <input value={name} onChange={(e) => { setName(e.target.value); setError('') }} placeholder="Например, Анна" autoComplete="name" />
              </label>
              <label className="field">
                <span>Телефон *</span>
                <input value={phone} onChange={(e) => { setPhone(formatPhone(e.target.value)); setError('') }} placeholder="+7 (___) ___-__-__" inputMode="tel" autoComplete="tel" />
              </label>
              <label className="field field-wide">
                <span>Комментарий пожелания</span>
                <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Например, противопоказания или удобное время для звонка" />
              </label>
            </div>

            <div className="summary">
              <h3>Детали записи</h3>
              <dl>
                <div><dt>Услуга</dt><dd>{service.title}</dd></div>
                <div><dt>Мастер</dt><dd>{masterId === 'any' ? 'Любой мастер' : masters.find((m) => m.id === masterId)?.name}</dd></div>
                <div><dt>Дата и время</dt><dd>{formatDate(date)} · {time}</dd></div>
                <div><dt>Длительность</dt><dd>{formatDuration(service.duration)}</dd></div>
                <div className="sum-total"><dt>К оплате на месте</dt><dd>{formatPrice(service.price)}</dd></div>
              </dl>
            </div>

            {error && <p className="err-msg">{error}</p>}

            <div className="panel-foot">
              <button className="btn btn-ghost" onClick={() => setStep(2)}>← Назад</button>
              <span className="panel-sum">Нажимая кнопку, вы соглашаетесь на обработку персональных данных</span>
              <button className="btn btn-gold" onClick={submit}>Подтвердить запись</button>
            </div>
          </section>
        )}

        {step === 4 && created && service && (
          <section className="panel done-panel">
            <div className="done-mark">✓</div>
            <h2>Спасибо, {created.name}! Запись оформлена</h2>
            <p className="done-sub">Мы свяжемся с вами по номеру {created.phone} для подтверждения.</p>
            <dl className="done-dl">
              <div><dt>Услуга</dt><dd>{service.title}</dd></div>
              <div><dt>Мастер</dt><dd>{db.masters.find((m) => m.id === created.masterId)?.name ?? '—'}</dd></div>
              <div><dt>Когда</dt><dd>{formatDate(created.date)} в {created.time}</dd></div>
              <div><dt>Номер записи</dt><dd>{created.id.slice(-6).toUpperCase()}</dd></div>
            </dl>
            <div className="done-actions">
              <button className="btn btn-primary" onClick={reset}>Записаться ещё раз</button>
              <Link to="/" className="btn btn-ghost">На главную</Link>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
