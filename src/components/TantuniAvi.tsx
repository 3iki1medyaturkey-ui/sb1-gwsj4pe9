import { useState, useEffect, useRef, useCallback } from 'react'
import { useApp } from '../context/AppContext'

interface GameItem {
  id: number
  x: number
  y: number
  isTantuni: boolean
  emoji: string
  createdAt: number
}

const YANLIS_MALZEMELER = [
  { emoji: '\uD83E\uDDC5', ad: 'Sogan' },
  { emoji: '\uD83C\uDF36\uFE0F', ad: 'Biber' },
  { emoji: '\uD83C\uDF4B', ad: 'Limon' },
  { emoji: '\uD83E\uDD64', ad: 'Ayran' },
  { emoji: '\uD83D\uDD25', ad: 'Aci sos' },
  { emoji: '\uD83E\uDED3', ad: 'Lavas' },
]

interface TantuniAviProps {
  onTamamla: () => void
}

export default function TantuniAvi({ onTamamla }: TantuniAviProps) {
  const { oyunAyarlari } = useApp()
  const [skor, setSkor] = useState(0)
  const [haklar, setHaklar] = useState(oyunAyarlari.hak_sayisi)
  const [items, setItems] = useState<GameItem[]>([])
  const [oyunBitti, setOyunBitti] = useState(false)
  const [kazandi, setKazandi] = useState(false)
  const [shaking, setShaking] = useState(false)
  const [uyari, setUyari] = useState('')
  const [confetti, setConfetti] = useState(false)
  const nextId = useRef(0)
  const alanRef = useRef<HTMLDivElement>(null)
  const spawnTimer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  const hedef = oyunAyarlari.tantuni_sayisi

  const spawnItem = useCallback(() => {
    if (!alanRef.current) return

    const rect = alanRef.current.getBoundingClientRect()
    const isTantuni = Math.random() * 100 < oyunAyarlari.tantuni_olasilik
    const size = isTantuni ? 52 : 45
    const x = Math.random() * (rect.width - size - 20) + 10
    const y = Math.random() * (oyunAyarlari.oyun_alani_yukseklik - size - 20) + 10

    const newItem: GameItem = {
      id: nextId.current++,
      x,
      y,
      isTantuni,
      emoji: isTantuni ? '\uD83C\uDF2F' : YANLIS_MALZEMELER[Math.floor(Math.random() * YANLIS_MALZEMELER.length)].emoji,
      createdAt: Date.now(),
    }

    setItems(prev => {
      if (prev.length >= oyunAyarlari.maks_oge) return prev
      return [...prev, newItem]
    })

    const lifespan = isTantuni ? oyunAyarlari.tantuni_omur_ms : oyunAyarlari.diger_omur_ms
    setTimeout(() => {
      setItems(prev => prev.filter(i => i.id !== newItem.id))
    }, lifespan)
  }, [oyunAyarlari])

  useEffect(() => {
    if (oyunBitti || kazandi) return
    spawnTimer.current = setInterval(spawnItem, oyunAyarlari.belirme_hizi_ms)
    return () => clearInterval(spawnTimer.current)
  }, [oyunBitti, kazandi, spawnItem, oyunAyarlari.belirme_hizi_ms])

  function handleClick(item: GameItem) {
    if (oyunBitti || kazandi) return

    setItems(prev => prev.filter(i => i.id !== item.id))

    if (item.isTantuni) {
      const yeniSkor = skor + 1
      setSkor(yeniSkor)
      if (yeniSkor >= hedef) {
        setKazandi(true)
        setConfetti(true)
        clearInterval(spawnTimer.current)
        setTimeout(onTamamla, 1500)
      }
    } else {
      const yeniHak = haklar - 1
      setHaklar(yeniHak)
      setShaking(true)
      setUyari('Yanlis! Bu tantuni degil!')
      setTimeout(() => setShaking(false), 300)
      setTimeout(() => setUyari(''), 1500)
      if (yeniHak <= 0) {
        setOyunBitti(true)
        clearInterval(spawnTimer.current)
      }
    }
  }

  function yenidenBasla() {
    setSkor(0)
    setHaklar(oyunAyarlari.hak_sayisi)
    setItems([])
    setOyunBitti(false)
    setKazandi(false)
    setConfetti(false)
    setUyari('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-5">
      <div className="glass-card max-w-[420px] w-full p-6 animate-[scaleIn_0.3s_ease-out]">
        <div className="flex justify-center">
          <img
            src="https://www.173.com.tr/images/logo.png"
            alt="173"
            className="h-9"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
        </div>

        <h2 className="text-white text-xl font-bold text-center mt-4">
          Tantuni Avi
        </h2>
        <p className="text-gray-400 text-sm text-center mt-1.5">
          Sadece tantunileri yakala! Digerlerine dokunma!
        </p>

        <div className="flex justify-between items-center mt-4">
          <span className="text-turuncu text-lg font-bold">{skor}/{hedef}</span>
          <div className="flex gap-1">
            {Array.from({ length: oyunAyarlari.hak_sayisi }).map((_, i) => (
              <span key={i} className="text-2xl">{i < haklar ? '\u2764\uFE0F' : '\uD83E\uDD0D'}</span>
            ))}
          </div>
        </div>

        <div className="w-full h-2.5 bg-[#1a1a1a] rounded-full mt-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-turuncu to-turuncu-koyu rounded-full transition-all duration-300"
            style={{ width: `${(skor / hedef) * 100}%` }}
          />
        </div>

        <div
          ref={alanRef}
          className={`relative mt-4 rounded-2xl border-2 overflow-hidden ${shaking ? 'animate-[shake_0.3s_ease-in-out]' : ''}`}
          style={{
            height: `${oyunAyarlari.oyun_alani_yukseklik}px`,
            background: 'radial-gradient(ellipse at center, #1a1208, #111)',
            borderColor: 'rgba(232, 122, 30, 0.12)',
          }}
        >
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: 'url(https://www.173.com.tr/slider/hakkimizda.png)',
              backgroundSize: 'contain',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />

          {items.map(item => (
            <button
              key={item.id}
              className="absolute cursor-pointer border-none p-0 flex items-center justify-center rounded-full animate-[popIn_0.3s_ease-out]"
              style={{
                left: item.x,
                top: item.y,
                width: item.isTantuni ? 52 : 45,
                height: item.isTantuni ? 52 : 45,
                background: item.isTantuni
                  ? 'rgba(232, 122, 30, 0.15)'
                  : 'rgba(150, 150, 150, 0.1)',
                boxShadow: item.isTantuni ? '0 0 12px rgba(232, 122, 30, 0.2)' : 'none',
                zIndex: 10,
              }}
              onClick={() => handleClick(item)}
            >
              <span className="text-3xl select-none">{item.emoji}</span>
            </button>
          ))}

          {uyari && (
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-center z-20 animate-[scaleIn_0.2s_ease-out]">
              <span className="bg-red-500/90 text-white text-sm font-bold px-4 py-2 rounded-xl">
                {uyari}
              </span>
            </div>
          )}

          {oyunBitti && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-30 rounded-2xl animate-[fadeIn_0.3s_ease-out]">
              <p className="text-2xl mb-2">Eyvah! Haklarin bitti</p>
              <p className="text-gray-400 text-sm mb-6">Tantunileri kacirdin! Tekrar dene.</p>
              <button
                onClick={yenidenBasla}
                className="bg-gradient-to-br from-turuncu to-turuncu-koyu text-white font-bold py-3 px-8 rounded-2xl cursor-pointer border-none hover:scale-[1.02] transition-transform"
              >
                TEKRAR DENE
              </button>
            </div>
          )}

          {kazandi && (
            <div className="absolute inset-0 bg-turuncu/20 flex flex-col items-center justify-center z-30 rounded-2xl animate-[fadeIn_0.3s_ease-out]">
              <p className="text-2xl font-bold text-white animate-[popIn_0.4s_ease-out]">
                Harika! {hedef} Tantuni Yakaladin!
              </p>
              {confetti && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  {Array.from({ length: 30 }).map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 rounded-full animate-[confettiFall_2s_ease-out_forwards]"
                      style={{
                        left: `${Math.random() * 100}%`,
                        backgroundColor: i % 2 === 0 ? '#E87A1E' : '#ffffff',
                        animationDelay: `${Math.random() * 0.5}s`,
                        animationDuration: `${1.5 + Math.random()}s`,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
