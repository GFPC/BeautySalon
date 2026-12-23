import type { DB } from './types'

export const CATEGORIES = ['Массаж', 'СПА', 'Косметология'] as const

export const seedDB: DB = {
  services: [
    {
      id: 's1',
      title: 'Классический массаж спины',
      category: 'Массаж',
      price: 2500,
      duration: 60,
      description: 'Глубокая проработка мышц спины и шеи, снятие напряжения и усталости за один сеанс.',
      active: true,
      popular: true,
    },
    {
      id: 's2',
      title: 'Общий массаж тела',
      category: 'Массаж',
      price: 4000,
      duration: 90,
      description: 'Комплексный массаж всего тела: тонус, лёгкость и ощущение обновления.',
      active: true,
    },
    {
      id: 's3',
      title: 'Лимфодренажный массаж',
      category: 'Массаж',
      price: 3200,
      duration: 60,
      description: 'Мягкая техника для снятия отёков и улучшения микроциркуляции.',
      active: true,
    },
    {
      id: 's4',
      title: 'SPA-программа «Релакс»',
      category: 'СПА',
      price: 5500,
      duration: 120,
      description: 'Ароматерапия, пилинг тела, обертывание и расслабляющий массаж в одном ритуале.',
      active: true,
      popular: true,
    },
    {
      id: 's5',
      title: 'Обёртывание водорослями',
      category: 'СПА',
      price: 2800,
      duration: 45,
      description: 'Детокс-обёртывание: моделирующий уход и бархатистая кожа.',
      active: true,
    },
    {
      id: 's6',
      title: 'Шоколадное SPA',
      category: 'СПА',
      price: 3500,
      duration: 75,
      description: 'Питательное обёртывание какао и массаж — мягкое преображение кожи.',
      active: true,
    },
    {
      id: 's7',
      title: 'Чистка лица ультразвуковая',
      category: 'Косметология',
      price: 3800,
      duration: 60,
      description: 'Атравматичная чистка с последующим увлажнением и успокоением кожи.',
      active: true,
      popular: true,
    },
    {
      id: 's8',
      title: 'Массаж лица',
      category: 'Косметология',
      price: 2200,
      duration: 40,
      description: 'Моделировка лица: лифтинг-эффект и естественное сияние кожи.',
      active: true,
    },
    {
      id: 's9',
      title: 'Пилинг кислотный',
      category: 'Косметология',
      price: 3000,
      duration: 45,
      description: 'Обновление кожи, выравнивание тона и рельефа, свежий ровный цвет лица.',
      active: true,
    },
  ],
  masters: [
    { id: 'm1', name: 'Елена', role: 'Массажист-реабилитолог', categories: ['Массаж', 'СПА'], active: true },
    { id: 'm2', name: 'Ирина', role: 'СПА-терапевт', categories: ['СПА'], active: true },
    { id: 'm3', name: 'Анна', role: 'Косметолог-эстетист', categories: ['Косметология', 'СПА'], active: true },
  ],
  bookings: [],
  settings: {
    salonName: 'Свободный Beauty Free',
    phone: '+7 (913) 831-00-55',
    address: 'г. Свободный, ул. Центральная, 1',
    openHour: 9,
    closeHour: 21,
    slotStep: 30,
    workDays: [1, 2, 3, 4, 5, 6],
    adminPassword: 'admin123',
  },
}

export function photosFor(slug: string) {
  return `https://images.unsplash.com/${slug}?auto=format&fit=crop&w=900&q=80`
}
