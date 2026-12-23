export interface Service {
  id: string
  title: string
  category: string
  price: number
  duration: number // minutes
  description: string
  active: boolean
  popular?: boolean
}

export interface Master {
  id: string
  name: string
  role: string
  categories: string[]
  photo?: string
  active: boolean
}

export type BookingStatus = 'new' | 'confirmed' | 'done' | 'cancelled'

export interface Booking {
  id: string
  serviceId: string
  masterId: string
  date: string // YYYY-MM-DD
  time: string // HH:MM
  duration: number
  name: string
  phone: string
  comment?: string
  status: BookingStatus
  createdAt: number
  source?: string
}

export interface Settings {
  salonName: string
  phone: string
  address: string
  openHour: number
  closeHour: number
  slotStep: number
  workDays: number[] // 0 = Sunday
  adminPassword: string
}

export interface DB {
  services: Service[]
  masters: Master[]
  bookings: Booking[]
  settings: Settings
}
