import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { resetDB, setDB, uid, useDB } from '../lib/storage'
import { statusLabel } from '../lib/booking'
import { formatDate, formatDuration, formatPrice, todayISO } from '../lib/format'
import type { Booking, BookingStatus, Service } from '../lib/types'

type Tab = 'dash' | 'bookings' | 'services' | 'masters' | 'settings'

const AUTH_KEY = 'beautyfree_admin_auth'

function useAuth() {
  const [ok, setOk] = useState(() => sessionStorage.getItem(AUTH_KEY) === '1')
  return {
    ok,
    login: () => { sessionStorage.setItem(AUTH_KEY, '1'); setOk(true) },
    logout: () => { sessionStorage.removeItem(AUTH_KEY); setOk(false) },
  }
}

export default function Admin() {
  const auth = useAuth()
  const [tab, setTab] = useState<Tab>('dash')

  if (!auth.ok) return <Login onOk={auth.login} />

  return (
    <div className="adm">
      <aside className="adm-side">
        <div className="adm-logo">
          <span className="brand-mark">B</span>
          <div><strong>Beauty Free</strong><em>панель администратора</em></div>
        </div>
        <nav className="adm-nav">
          {([
            ['dash', 'Дашборд', '◈'],
            ['bookings', 'Записи', '▤'],
            ['services', 'Услуги', '✦'],
            ['masters', 'Мастера', '☺'],
            ['settings', 'Настройки', '⚙'],
          ] as [Tab, string, string][]).map(([id, label, icon]) => (
            <button key={id} className={`adm-link ${tab === id ? 'adm-link-on' : ''}`} onClick={() => setTab(id)}>
              <span>{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="adm-side-foot">
          <Link to="/" className="adm-side-btn">← Открыть сайт</Link>
          <button className="adm-side-btn" onClick={auth.logout}>Выйти</button>
        </div>
      </aside>

      <main className="adm-main">
        {tab === 'dash' && <Dash onGo={setTab} />}
        {tab === 'bookings' && <Bookings />}
        {tab === 'services' && <Services />}
        {tab === 'masters' && <Masters />}
        {tab === 'settings' && <Settings />}
      </main>
    </div>
  )
}

function Login({ onOk }: { onOk: () => void }) {
  const db = useDB()
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (pass === db.settings.adminPassword) onOk()
    else setErr('Неверный пароль')
  }
  return (
    <div className="adm-login">
      <form className="adm-login-card" onSubmit={submit}>
        <span className="brand-mark">B</span>
        <h1>Вход в панель</h1>
        <p>Введите пароль администратора салона</p>
        <label className="field">
          <span>Пароль</span>
          <input type="password" value={pass} onChange={(e) => { setPass(e.target.value); setErr('') }} placeholder="••••••" autoFocus />
        </label>
        {err && <p className="err-msg">{err}</p>}
        <button className="btn btn-primary" type="submit">Войти</button>
        <Link to="/" className="adm-login-back">← На сайт</Link>
        <p className="adm-hint">Демо-пароль: <b>admin123</b></p>
      </form>
    </div>
  )
}

function Dash({ onGo }: { onGo: (t: Tab) => void }) {
  const db = useDB()
  const today = todayISO()
  const active = db.bookings.filter((b) => b.status !== 'cancelled')
  const todayList = active.filter((b) => b.date === today).sort((a, b) => a.time.localeCompare(b.time))
  const fresh = db.bookings.filter((b) => b.status === 'new').length
  const revenue = active.filter((b) => b.status === 'done').reduce((sum, b) => {
    const s = db.services.find((x) => x.id === b.serviceId)
    return sum + (s?.price ?? 0)
  }, 0)
  const upcoming = active.filter((b) => b.date > today).length

  return (
    <>
      <AdminHead title="Дашборд" sub={`Сегодня ${formatDate(today)}`} />
      <div className="stat-grid">
        <Stat label="Записей сегодня" value={String(todayList.length)} accent />
        <Stat label="Новых заявок" value={String(fresh)} />
        <Stat label="Предстоящих записей" value={String(upcoming)} />
        <Stat label="Выручка (выполнено)" value={formatPrice(revenue)} />
      </div>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Расписание на сегодня</h2>
          <button className="adm-link-btn" onClick={() => onGo('bookings')}>Все записи →</button>
        </div>
        {todayList.length ? (
          <div className="adm-list">
            {todayList.map((b) => (
              <div className="adm-row" key={b.id}>
                <span className="adm-time">{b.time}</span>
                <div className="adm-row-main">
                  <strong>{db.services.find((s) => s.id === b.serviceId)?.title ?? 'Услуга удалена'}</strong>
                  <span>{b.name} · {b.phone}</span>
                </div>
                <span className="adm-master">{db.masters.find((m) => m.id === b.masterId)?.name ?? '—'}</span>
                <StatusPill status={b.status} />
              </div>
            ))}
          </div>
        ) : (
          <p className="empty">На сегодня записей пока нет.</p>
        )}
      </section>
    </>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`stat ${accent ? 'stat-accent' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function AdminHead({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <header className="adm-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {right}
    </header>
  )
}

function StatusPill({ status }: { status: BookingStatus }) {
  return <span className={`pill pill-${status}`}>{statusLabel(status)}</span>
}

const FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'new', label: 'Новые' },
  { id: 'confirmed', label: 'Подтверждённые' },
  { id: 'done', label: 'Выполненные' },
  { id: 'cancelled', label: 'Отменённые' },
  { id: 'today', label: 'Сегодня' },
]

function Bookings() {
  const db = useDB()
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(false)
  const today = todayISO()

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return db.bookings
      .filter((b) => {
        if (filter === 'today') return b.date === today
        if (filter !== 'all') return b.status === filter
        return true
      })
      .filter((b) => !needle || b.name.toLowerCase().includes(needle) || b.phone.includes(needle))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  }, [db.bookings, filter, q, today])

  const setStatus = (id: string, status: BookingStatus) => {
    setDB((prev) => ({ ...prev, bookings: prev.bookings.map((b) => (b.id === id ? { ...b, status } : b)) }))
  }

  const remove = (id: string) => {
    if (!confirm('Удалить запись? Действие необратимо.')) return
    setDB((prev) => ({ ...prev, bookings: prev.bookings.filter((b) => b.id !== id) }))
  }

  return (
    <>
      <AdminHead
        title="Записи"
        sub={`Всего: ${db.bookings.length}`}
        right={<button className="btn btn-gold btn-sm" onClick={() => setModal(true)}>+ Новая запись</button>}
      />
      <div className="adm-tools">
        <div className="adm-filters">
          {FILTERS.map((f) => (
            <button key={f.id} className={`adm-chip ${filter === f.id ? 'adm-chip-on' : ''}`} onClick={() => setFilter(f.id)}>
            {f.label}
            {f.id === 'new' && db.bookings.filter((b) => b.status === 'new').length > 0 && (
              <b>{db.bookings.filter((b) => b.status === 'new').length}</b>
            )}
            </button>
          ))}
        </div>
        <input className="adm-search" placeholder="Поиск по имени или телефону…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="adm-card adm-table-wrap">
        {list.length ? (
          <table className="adm-table">
            <thead>
              <tr>
                <th>Дата и время</th>
                <th>Клиент</th>
                <th>Услуга</th>
                <th>Мастер</th>
                <th>Статус</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((b) => (
                <tr key={b.id}>
                  <td>
                    <strong>{formatDate(b.date)}</strong>
                    <span className="adm-cell-sub">{b.time} · {formatDuration(b.duration)}</span>
                  </td>
                  <td>
                    <strong>{b.name}</strong>
                    <a className="adm-cell-sub" href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.phone}</a>
                  </td>
                  <td>
                    {db.services.find((s) => s.id === b.serviceId)?.title ?? '—'}
                    {b.comment && <span className="adm-cell-sub">«{b.comment}»</span>}
                  </td>
                  <td>{db.masters.find((m) => m.id === b.masterId)?.name ?? '—'}</td>
                  <td><StatusPill status={b.status} /></td>
                  <td className="adm-actions">
                    {b.status === 'new' && <button className="act act-ok" title="Подтвердить" onClick={() => setStatus(b.id, 'confirmed')}>✓</button>}
                    {(b.status === 'new' || b.status === 'confirmed') && (
                      <button className="act act-done" title="Выполнена" onClick={() => setStatus(b.id, 'done')}>★</button>
                    )}
                    {b.status !== 'cancelled' && b.status !== 'done' && (
                      <button className="act act-cancel" title="Отменить" onClick={() => setStatus(b.id, 'cancelled')}>✕</button>
                    )}
                    <button className="act act-del" title="Удалить" onClick={() => remove(b.id)}>🗑</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">Записей не найдено. Попробуйте изменить фильтр.</p>
        )}
      </div>

      {modal && <NewBookingModal onClose={() => setModal(false)} />}
    </>
  )
}

function NewBookingModal({ onClose }: { onClose: () => void }) {
  const db = useDB()
  const services = db.services.filter((s) => s.active)
  const [serviceId, setServiceId] = useState(services[0]?.id ?? '')
  const [masterId, setMasterId] = useState('any')
  const [date, setDate] = useState(todayISO())
  const [time, setTime] = useState('10:00')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState('')

  const save = () => {
    const service = services.find((s) => s.id === serviceId)
    if (!service) return setErr('Выберите услугу')
    if (name.trim().length < 2) return setErr('Укажите имя')
    if (phone.replace(/\D/g, '').length < 10) return setErr('Укажите телефон')
    const booking: Booking = {
      id: uid('b'),
      serviceId,
      masterId: masterId === 'any' ? (db.masters.find((m) => m.active && m.categories.includes(service.category))?.id ?? '') : masterId,
      date,
      time,
      duration: service.duration,
      name: name.trim(),
      phone,
      status: 'confirmed',
      createdAt: Date.now(),
      source: 'admin',
    }
    setDB((prev) => ({ ...prev, bookings: [...prev.bookings, booking] }))
    onClose()
  }

  return (
    <div className="modal-veil" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><h2>Новая запись</h2><button className="modal-x" onClick={onClose}>✕</button></div>
        <div className="form-grid">
          <label className="field"><span>Услуга</span>
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
              {services.map((s) => <option key={s.id} value={s.id}>{s.title} · {s.duration} мин</option>)}
            </select>
          </label>
          <label className="field"><span>Мастер</span>
            <select value={masterId} onChange={(e) => setMasterId(e.target.value)}>
              <option value="any">Любой</option>
              {db.masters.filter((m) => m.active).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </label>
          <label className="field"><span>Дата</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="field"><span>Время</span><input type="time" step={900} value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <label className="field"><span>Имя клиента</span><input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label className="field"><span>Телефон</span><input value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
        </div>
        {err && <p className="err-msg">{err}</p>}
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Отмена</button>
          <button className="btn btn-gold" onClick={save}>Сохранить запись</button>
        </div>
      </div>
    </div>
  )
}

function Services() {
  const db = useDB()
  const [editing, setEditing] = useState<Service | 'new' | null>(null)

  const toggle = (id: string) =>
    setDB((prev) => ({ ...prev, services: prev.services.map((s) => (s.id === id ? { ...s, active: !s.active } : s)) }))

  const save = (s: Service) => {
    setDB((prev) => ({
      ...prev,
      services: prev.services.some((x) => x.id === s.id) ? prev.services.map((x) => (x.id === s.id ? s : x)) : [...prev.services, s],
    }))
    setEditing(null)
  }

  const remove = (id: string) => {
    if (!confirm('Удалить услугу?')) return
    setDB((prev) => ({ ...prev, services: prev.services.filter((s) => s.id !== id) }))
  }

  return (
    <>
      <AdminHead
        title="Услуги"
        sub={`Активных: ${db.services.filter((s) => s.active).length} из ${db.services.length}`}
        right={<button className="btn btn-gold btn-sm" onClick={() => setEditing('new')}>+ Добавить услугу</button>}
      />
      <div className="adm-card adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr><th>Название</th><th>Категория</th><th>Цена</th><th>Длительность</th><th>Статус</th><th /></tr>
          </thead>
          <tbody>
            {db.services.map((s) => (
              <tr key={s.id} className={s.active ? '' : 'row-off'}>
                <td>
                  <strong>{s.title}</strong>
                  <span className="adm-cell-sub">{s.description}</span>
                </td>
                <td><span className="adm-tag">{s.category}</span></td>
                <td><strong>{formatPrice(s.price)}</strong></td>
                <td>{formatDuration(s.duration)}</td>
                <td>
                  <button className={`switch ${s.active ? 'switch-on' : ''}`} onClick={() => toggle(s.id)} aria-pressed={s.active}>
                    <span />{s.active ? 'Показывается' : 'Скрыта'}
                  </button>
                </td>
                <td className="adm-actions">
                  <button className="act" title="Редактировать" onClick={() => setEditing(s)}>✎</button>
                  <button className="act act-del" title="Удалить" onClick={() => remove(s.id)}>🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <ServiceModal service={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSave={save} />}
    </>
  )
}

function ServiceModal({ service, onClose, onSave }: { service: Service | null; onClose: () => void; onSave: (s: Service) => void }) {
  const [form, setForm] = useState<Service>(
    service ?? { id: uid('s'), title: '', category: 'Массаж', price: 2000, duration: 60, description: '', active: true },
  )
  const [err, setErr] = useState('')
  const set = <K extends keyof Service>(k: K, v: Service[K]) => setForm((f) => ({ ...f, [k]: v }))

  const submit = () => {
    if (form.title.trim().length < 2) return setErr('Введите название услуги')
    if (form.price <= 0) return setErr('Цена должна быть больше нуля')
    if (form.duration < 15) return setErr('Длительность — минимум 15 минут')
    onSave({ ...form, title: form.title.trim(), description: form.description.trim() || 'Индивидуальный уход с заботой о вас.' })
  }

  return (
    <div className="modal-veil" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head"><h2>{service ? 'Редактировать услугу' : 'Новая услуга'}</h2><button className="modal-x" onClick={onClose}>✕</button></div>
        <div className="form-grid">
          <label className="field field-wide"><span>Название *</span><input value={form.title} onChange={(e) => set('title', e.target.value)} /></label>
          <label className="field"><span>Категория</span>
            <select value={form.category} onChange={(e) => set('category', e.target.value)}>
              {['Массаж', 'СПА', 'Косметология'].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="field"><span>Цена, ₽</span><input type="number" min={0} value={form.price} onChange={(e) => set('price', Number(e.target.value))} /></label>
          <label className="field"><span>Длительность, мин</span><input type="number" min={15} step={15} value={form.duration} onChange={(e) => set('duration', Number(e.target.value))} /></label>
          <label className="field"><span>Популярная услуга</span>
            <select value={form.popular ? '1' : '0'} onChange={(e) => set('popular', e.target.value === '1')}>
              <option value="0">Нет</option><option value="1">Да, показать «Хит»</option>
            </select>
          </label>
          <label className="field field-wide"><span>Описание</span><textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} /></label>
        </div>
        {err && <p className="err-msg">{err}</p>}
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Отмена</button>
          <button className="btn btn-gold" onClick={submit}>Сохранить</button>
        </div>
      </div>
    </div>
  )
}

function Masters() {
  const db = useDB()
  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [cats, setCats] = useState<string[]>(['Массаж'])

  const toggle = (id: string) =>
    setDB((prev) => ({ ...prev, masters: prev.masters.map((m) => (m.id === id ? { ...m, active: !m.active } : m)) }))

  const add = () => {
    if (name.trim().length < 2 || !cats.length) return
    setDB((prev) => ({
      ...prev,
      masters: [...prev.masters, { id: uid('m'), name: name.trim(), role: role.trim() || 'Мастер салона', categories: cats, active: true }],
    }))
    setName(''); setRole(''); setCats(['Массаж'])
  }

  const remove = (id: string) => {
    if (!confirm('Удалить мастера?')) return
    setDB((prev) => ({ ...prev, masters: prev.masters.filter((m) => m.id !== id) }))
  }

  const toggleCat = (c: string) => setCats((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))

  return (
    <>
      <AdminHead title="Мастера" sub={`В команде: ${db.masters.filter((m) => m.active).length}`} />
      <div className="masters-adm">
        {db.masters.map((m) => (
          <div className={`adm-card master-adm ${m.active ? '' : 'row-off'}`} key={m.id}>
            <div className="master-avatar">{m.name.charAt(0)}</div>
            <div className="master-adm-copy">
              <strong>{m.name}</strong>
              <span>{m.role}</span>
              <div className="master-tags">{m.categories.map((c) => <span key={c}>{c}</span>)}</div>
            </div>
            <div className="master-adm-actions">
              <button className={`switch ${m.active ? 'switch-on' : ''}`} onClick={() => toggle(m.id)}><span />{m.active ? 'Работает' : 'Скрыт'}</button>
              <button className="act act-del" title="Удалить" onClick={() => remove(m.id)}>🗑</button>
            </div>
          </div>
        ))}
      </div>
      <div className="adm-card add-master">
        <h3>Добавить мастера</h3>
        <div className="form-grid">
          <label className="field"><span>Имя</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Например, Ольга" /></label>
          <label className="field"><span>Специализация</span><input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Массажист" /></label>
          <div className="field field-wide">
            <span>Направления</span>
            <div className="chip-row">
              {['Массаж', 'СПА', 'Косметология'].map((c) => (
                <button key={c} className={`chip ${cats.includes(c) ? 'chip-on' : ''}`} onClick={() => toggleCat(c)}>{c}</button>
              ))}
            </div>
          </div>
        </div>
        <button className="btn btn-gold btn-sm" onClick={add} disabled={name.trim().length < 2 || !cats.length}>Добавить мастера</button>
      </div>
    </>
  )
}

function Settings() {
  const db = useDB()
  const s = db.settings
  const [form, setForm] = useState(s)
  const [saved, setSaved] = useState(false)

  const save = () => {
    setDB((prev) => ({ ...prev, settings: form }))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }))

  const DAYS = [[1, 'Пн'], [2, 'Вт'], [3, 'Ср'], [4, 'Чт'], [5, 'Пт'], [6, 'Сб'], [0, 'Вс']] as [number, string][]
  const toggleDay = (d: number) =>
    setForm((f) => ({ ...f, workDays: f.workDays.includes(d) ? f.workDays.filter((x) => x !== d) : [...f.workDays, d] }))

  return (
    <>
      <AdminHead title="Настройки" sub="Контакты, график работы и доступ в панель" />
      <div className="adm-card settings-card">
        <div className="form-grid">
          <label className="field field-wide"><span>Название салона</span><input value={form.salonName} onChange={(e) => set('salonName', e.target.value)} /></label>
          <label className="field"><span>Телефон</span><input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></label>
          <label className="field"><span>Адрес</span><input value={form.address} onChange={(e) => set('address', e.target.value)} /></label>
          <label className="field"><span>Открытие, ч</span><input type="number" min={0} max={23} value={form.openHour} onChange={(e) => set('openHour', Number(e.target.value))} /></label>
          <label className="field"><span>Закрытие, ч</span><input type="number" min={1} max={24} value={form.closeHour} onChange={(e) => set('closeHour', Number(e.target.value))} /></label>
          <label className="field"><span>Шаг сетки времени, мин</span>
            <select value={form.slotStep} onChange={(e) => set('slotStep', Number(e.target.value))}>
              {[15, 30, 60].map((v) => <option key={v} value={v}>{v} мин</option>)}
            </select>
          </label>
          <label className="field"><span>Пароль администратора</span><input value={form.adminPassword} onChange={(e) => set('adminPassword', e.target.value)} /></label>
        </div>
        <div className="field">
          <span>Рабочие дни</span>
          <div className="chip-row">
            {DAYS.map(([d, label]) => (
              <button key={d} className={`chip ${form.workDays.includes(d) ? 'chip-on' : ''}`} onClick={() => toggleDay(d)}>{label}</button>
            ))}
          </div>
        </div>
        <div className="settings-foot">
          <button className="btn btn-gold" onClick={save}>Сохранить настройки</button>
          {saved && <span className="saved-note">✓ Изменения сохранены</span>}
          <button className="btn btn-ghost danger-text" onClick={() => { if (confirm('Сбросить все данные к демо-состоянию?')) resetDB() }}>
            Сбросить демо-данные
          </button>
        </div>
      </div>
    </>
  )
}
