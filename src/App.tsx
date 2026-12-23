import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import BookingPage from './pages/Booking'
import Admin from './pages/Admin'

export default function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (!pathname.startsWith('/admin')) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  if (pathname.startsWith('/admin')) return <Admin />

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
    </>
  )
}
