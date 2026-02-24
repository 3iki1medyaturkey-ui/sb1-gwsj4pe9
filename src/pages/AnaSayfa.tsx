import { useState, useCallback, lazy, Suspense } from 'react'
import { useApp } from '../context/AppContext'
import Header from '../components/Header'
import ImsakiyeBar from '../components/ImsakiyeBar'
import HashtagAlani from '../components/HashtagAlani'
import Footer from '../components/Footer'

const Splash = lazy(() => import('../components/Splash'))
const KayitFormu = lazy(() => import('../components/KayitFormu'))
const TantuniAvi = lazy(() => import('../components/TantuniAvi'))
const KatilimOnay = lazy(() => import('../components/KatilimOnay'))
const Takvim = lazy(() => import('../components/Takvim'))

type Adim = 'splash' | 'kayit' | 'oyun' | 'onay' | 'tamam'

export default function AnaSayfa() {
  const { kullanici, buDonemKatildi, yasakli, katilimKaydet } = useApp()
  const [adim, setAdim] = useState<Adim>('splash')

  const handleKatil = useCallback(() => {
    if (yasakli) {
      alert('Güvenlik ihlali tespit edildi')
      return
    }
    if (!kullanici) {
      setAdim('kayit')
    } else if (buDonemKatildi) {
      setAdim('tamam')
    } else {
      setAdim('oyun')
    }
  }, [kullanici, buDonemKatildi, yasakli])

  const handleKayitBasarili = useCallback(() => {
    setAdim('oyun')
  }, [])

  const handleOyunTamamla = useCallback(async () => {
    const result = await katilimKaydet(false)
    if (result.ok) {
      setAdim('onay')
    } else if (result.hata?.includes('zaten katıldınız')) {
      setAdim('tamam')
    }
  }, [katilimKaydet])

  const handleOnayKapat = useCallback(() => {
    setAdim('tamam')
    document.getElementById('takvim')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  return (
    <div className="min-h-screen bg-arkaplan">
      <Suspense fallback={null}>
        {adim === 'kayit' && (
          <KayitFormu onBasarili={handleKayitBasarili} />
        )}
        {adim === 'oyun' && (
          <TantuniAvi onTamamla={handleOyunTamamla} />
        )}
        {adim === 'onay' && (
          <KatilimOnay onKapat={handleOnayKapat} />
        )}
      </Suspense>

      <Suspense fallback={
        <section className="min-h-screen flex items-center justify-center bg-[#111]">
          <div className="w-8 h-8 border-2 border-turuncu border-t-transparent rounded-full animate-spin" />
        </section>
      }>
        <Splash onKatil={handleKatil} />
      </Suspense>

      <Header />
      <ImsakiyeBar />
      <HashtagAlani />
      <Suspense fallback={<div className="flex justify-center py-16"><div className="w-6 h-6 border-2 border-turuncu border-t-transparent rounded-full animate-spin" /></div>}>
        <Takvim />
      </Suspense>
      <Footer />
    </div>
  )
}
