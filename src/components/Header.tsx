import { useApp } from '../context/AppContext'
import { getRamazanGunu, getBugunImsakiye } from '../lib/helpers'

export default function Header() {
  const { kullanici, cikisYap } = useApp()
  const gun = getRamazanGunu()
  const bugun = getBugunImsakiye()

  return (
    <header
      className="sticky top-0 z-40 h-[60px] flex items-center justify-between px-4 md:px-8"
      style={{
        background: 'linear-gradient(90deg, #E87A1E, #C45A0B)',
        boxShadow: '0 4px 20px rgba(232, 122, 30, 0.3)',
      }}
    >
      <div className="flex items-center gap-3">
        <img
          src="https://www.173.com.tr/images/logo.png"
          alt="173"
          className="h-10"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />
        <span className="text-white/80 text-sm hidden sm:block">173 Tantuni Avı</span>
      </div>

      <div className="text-center hidden sm:block">
        <p className="text-white font-bold text-sm">
          Ramazan {gun > 0 && gun <= 29 ? `${gun}. Gün` : ''}
        </p>
        <p className="text-white/70 text-xs">{bugun.tarih} {bugun.gunAdi}</p>
      </div>

      <div>
        {kullanici ? (
          <div className="flex items-center gap-3">
            <span className="text-white text-sm">{kullanici.kullanici_adi}</span>
            <button
              onClick={cikisYap}
              className="text-white/70 text-xs hover:text-white cursor-pointer bg-transparent border-none"
            >
              Çıkış
            </button>
          </div>
        ) : (
          <span className="text-white/70 text-sm">Giriş Yap</span>
        )}
      </div>
    </header>
  )
}
