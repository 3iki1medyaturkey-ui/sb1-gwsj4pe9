import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { formatTelefon, validateKullaniciAdi, validateTelefon } from '../lib/helpers'

interface KayitFormuProps {
  onBasarili: () => void
}

export default function KayitFormu({ onBasarili }: KayitFormuProps) {
  const { kayitOl } = useApp()
  const [kullaniciAdi, setKullaniciAdi] = useState('')
  const [telefon, setTelefon] = useState('')
  const [kvkk, setKvkk] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')

  const adHata = kullaniciAdi ? validateKullaniciAdi(kullaniciAdi) : null
  const telHata = telefon ? validateTelefon(telefon) : null

  const gecerli = !adHata && !telHata && kullaniciAdi.length >= 3 && telefon.replace(/\D/g, '').length === 11 && kvkk

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!gecerli || yukleniyor) return
    setYukleniyor(true)
    setHata('')

    const result = await kayitOl(kullaniciAdi, telefon)
    if (result.ok) {
      onBasarili()
    } else {
      setHata(result.hata || 'Bir hata olustu')
    }
    setYukleniyor(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-5">
      <form
        onSubmit={handleSubmit}
        className="glass-card max-w-[420px] w-full p-8 animate-[scaleIn_0.3s_ease-out]"
      >
        <div className="flex justify-center">
          <img
            src="https://www.173.com.tr/images/logo.png"
            alt="173"
            className="h-12"
            onError={(e) => { e.currentTarget.style.display = 'none' }}
          />
        </div>

        <h2 className="text-white text-2xl font-bold text-center mt-7">
          Tantuni Av&#305;na Kat&#305;l
        </h2>
        <p className="text-gray-400 text-sm text-center mt-2">
          Bilgilerini gir, av&#305; ba&#351;lat
        </p>

        <div className="mt-8 space-y-5">
          <div>
            <label className="text-gray-400 text-xs block mb-1.5">Kullan&#305;c&#305; Ad&#305;</label>
            <input
              type="text"
              value={kullaniciAdi}
              onChange={(e) => setKullaniciAdi(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              placeholder="ornek_kullanici"
              maxLength={20}
              className="w-full h-[52px] bg-[#1a1a1a] border border-cerceve rounded-xl px-4 text-white placeholder:text-gray-600 focus:border-turuncu focus:outline-none transition-colors"
            />
            <p className="text-[11px] text-gray-500 mt-1">
              {adHata ? <span className="text-red-400">{adHata}</span> : 'K\u00fc\u00e7\u00fck harf, rakam ve alt \u00e7izgi. 3-20 karakter.'}
            </p>
          </div>

          <div>
            <label className="text-gray-400 text-xs block mb-1.5">Telefon Numaras&#305;</label>
            <input
              type="tel"
              value={telefon}
              onChange={(e) => setTelefon(formatTelefon(e.target.value))}
              placeholder="05XX XXX XX XX"
              className="w-full h-[52px] bg-[#1a1a1a] border border-cerceve rounded-xl px-4 text-white placeholder:text-gray-600 focus:border-turuncu focus:outline-none transition-colors"
            />
            <p className="text-[11px] text-gray-500 mt-1">
              {telHata ? <span className="text-red-400">{telHata}</span> : 'Kazan\u0131rsan SMS ile bilgilendirece\u011fiz'}
            </p>
          </div>

          <label className="flex items-start gap-3 cursor-pointer mt-6">
            <input
              type="checkbox"
              checked={kvkk}
              onChange={(e) => setKvkk(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-turuncu shrink-0"
            />
            <span className="text-[11px] text-gray-400 leading-relaxed">
              Ki&#351;isel verilerimin 173 Tantuni ve Kokore&#231; taraf&#305;ndan &#231;ekili&#351; kapsam&#305;nda
              i&#351;lenmesini ve SMS g&#246;nderilmesini kabul ediyorum. 6698 say&#305;l&#305; KVKK
              kapsam&#305;ndaki haklar&#305;m sakl&#305;d&#305;r.
            </span>
          </label>
        </div>

        {hata && (
          <p className="text-red-400 text-sm text-center mt-4">{hata}</p>
        )}

        <button
          type="submit"
          disabled={!gecerli || yukleniyor}
          className="w-full mt-7 bg-gradient-to-br from-turuncu to-turuncu-koyu text-white font-bold py-4 rounded-2xl disabled:opacity-30 transition-all hover:scale-[1.02] hover:shadow-lg cursor-pointer disabled:cursor-not-allowed"
        >
          {yukleniyor ? 'Y\u00fckleniyor...' : 'AVI BA\u015eLAT'}
        </button>
      </form>
    </div>
  )
}
