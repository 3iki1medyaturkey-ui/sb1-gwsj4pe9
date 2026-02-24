import { useState, useEffect } from 'react'
import { adminGet, adminPut } from '../adminApi'

interface OyunAyarlari {
  tantuni_sayisi: number
  belirme_hizi_ms: number
  tantuni_omur_ms: number
  diger_omur_ms: number
  maks_oge: number
  tantuni_olasilik: number
  hak_sayisi: number
  oyun_alani_yukseklik: number
}

const FIELDS: Array<{ key: keyof OyunAyarlari; label: string; min: number; max: number; step: number; desc: string }> = [
  { key: 'tantuni_sayisi', label: 'Hedef Tantuni Sayisi', min: 1, max: 30, step: 1, desc: 'Oyuncunun yakalaması gereken tantuni sayisi' },
  { key: 'hak_sayisi', label: 'Can Sayisi', min: 1, max: 10, step: 1, desc: 'Yanlis tiklamada kaybedilen can' },
  { key: 'belirme_hizi_ms', label: 'Belirme Hizi (ms)', min: 200, max: 3000, step: 50, desc: 'Yeni ogenin belirme suresi (ms cinsinden)' },
  { key: 'tantuni_omur_ms', label: 'Tantuni Omru (ms)', min: 1000, max: 8000, step: 100, desc: 'Tantuninin ekranda kalma suresi' },
  { key: 'diger_omur_ms', label: 'Diger Omur (ms)', min: 1000, max: 8000, step: 100, desc: 'Yanlis ogelerin ekranda kalma suresi' },
  { key: 'maks_oge', label: 'Maks Oge Sayisi', min: 3, max: 30, step: 1, desc: 'Ayni anda ekranda olabilecek maks oge' },
  { key: 'tantuni_olasilik', label: 'Tantuni Olasiligi (%)', min: 10, max: 90, step: 5, desc: 'Beliren ogenin tantuni olma olasiligi' },
  { key: 'oyun_alani_yukseklik', label: 'Oyun Alani Yuksekligi (px)', min: 200, max: 600, step: 10, desc: 'Oyun alaninin piksel yuksekligi' },
]

export default function AdminAyarlar() {
  const [ayarlar, setAyarlar] = useState<OyunAyarlari | null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)
  const [kaydediyor, setKaydediyor] = useState(false)
  const [mesaj, setMesaj] = useState('')

  useEffect(() => {
    loadAyarlar()
  }, [])

  async function loadAyarlar() {
    try {
      const data = await adminGet<{ data: OyunAyarlari }>('oyun-ayarlari')
      if (data.data) setAyarlar(data.data)
    } catch { /* ignore */ }
    setYukleniyor(false)
  }

  async function handleKaydet() {
    if (!ayarlar) return
    setKaydediyor(true)
    setMesaj('')
    try {
      const result = await adminPut<{ ok: boolean; mesaj?: string }>('oyun-ayarlari', {
        tantuni_sayisi: ayarlar.tantuni_sayisi,
        belirme_hizi_ms: ayarlar.belirme_hizi_ms,
        tantuni_omur_ms: ayarlar.tantuni_omur_ms,
        diger_omur_ms: ayarlar.diger_omur_ms,
        maks_oge: ayarlar.maks_oge,
        tantuni_olasilik: ayarlar.tantuni_olasilik,
        hak_sayisi: ayarlar.hak_sayisi,
        oyun_alani_yukseklik: ayarlar.oyun_alani_yukseklik,
      })
      setMesaj(result.ok ? 'Ayarlar kaydedildi' : (result.mesaj || 'Hata'))
    } catch {
      setMesaj('Baglanti hatasi')
    }
    setKaydediyor(false)
    setTimeout(() => setMesaj(''), 3000)
  }

  if (yukleniyor) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-turuncu border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!ayarlar) return <p className="text-gray-400">Ayarlar yuklenemedi.</p>

  return (
    <div className="max-w-2xl space-y-6">
      <p className="text-gray-400 text-sm">
        Oyun zorlugunu ve parametrelerini buradan ayarlayabilirsiniz. Degisiklikler aninda uygulanir.
      </p>

      <div className="space-y-5">
        {FIELDS.map(field => (
          <div key={field.key} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-white text-sm font-medium">{field.label}</label>
              <span className="text-turuncu font-bold text-lg">{ayarlar[field.key]}</span>
            </div>
            <p className="text-gray-500 text-xs mb-3">{field.desc}</p>
            <input
              type="range"
              min={field.min}
              max={field.max}
              step={field.step}
              value={ayarlar[field.key]}
              onChange={e => setAyarlar({ ...ayarlar, [field.key]: parseInt(e.target.value) })}
              className="w-full accent-turuncu"
            />
            <div className="flex justify-between text-[10px] text-gray-600 mt-1">
              <span>{field.min}</span>
              <span>{field.max}</span>
            </div>
          </div>
        ))}
      </div>

      {mesaj && (
        <p className={`text-sm text-center ${mesaj.includes('kaydedildi') ? 'text-emerald-400' : 'text-red-400'}`}>
          {mesaj}
        </p>
      )}

      <button
        onClick={handleKaydet}
        disabled={kaydediyor}
        className="w-full bg-gradient-to-br from-turuncu to-turuncu-koyu text-white font-bold py-3.5 rounded-xl cursor-pointer hover:opacity-90 transition-opacity border-none disabled:opacity-50"
      >
        {kaydediyor ? 'Kaydediliyor...' : 'AYARLARI KAYDET'}
      </button>
    </div>
  )
}
