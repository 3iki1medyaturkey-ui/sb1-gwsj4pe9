import { useState, useEffect, useCallback } from 'react'
import { adminGet } from '../adminApi'

interface Katilim {
  id: string
  kullanici_adi: string
  ramazan_gunu: number
  donem: number
  katilim_tarihi: string
  instagram_etiket: boolean
  oyun_tamamlandi: boolean
  ip_adresi: string
  olusturma_tarih: string
}

export default function AdminKatilimlar() {
  const [katilimlar, setKatilimlar] = useState<Katilim[]>([])
  const [toplam, setToplam] = useState(0)
  const [sayfa, setSayfa] = useState(1)
  const [donemFiltre, setDonemFiltre] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)

  const yukle = useCallback(async () => {
    setYukleniyor(true)
    try {
      let url = `katilimlar?page=${sayfa}&limit=30`
      if (donemFiltre) url += `&donem=${donemFiltre}`
      const data = await adminGet<{ data: Katilim[]; toplam: number }>(url)
      setKatilimlar(data.data || [])
      setToplam(data.toplam || 0)
    } catch { /* ignore */ }
    setYukleniyor(false)
  }, [sayfa, donemFiltre])

  useEffect(() => { yukle() }, [yukle])

  const toplamSayfa = Math.ceil(toplam / 30)

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <p className="text-gray-400 text-sm">{toplam} katilim</p>
        <select
          value={donemFiltre}
          onChange={e => { setDonemFiltre(e.target.value); setSayfa(1) }}
          className="h-10 bg-[#111] border border-[#333] rounded-lg px-3 text-white text-sm focus:border-turuncu focus:outline-none"
        >
          <option value="">Tum donemler</option>
          {Array.from({ length: 29 }, (_, i) => (
            <option key={i + 1} value={i + 1}>Donem {i + 1}</option>
          ))}
        </select>
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a2a]">
                <th className="text-left text-gray-500 font-medium px-4 py-3">Kullanici</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3">Donem</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3">Ramazan Gunu</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Instagram</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden md:table-cell">IP</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Tarih</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-500">Yukleniyor...</td></tr>
              ) : katilimlar.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-gray-500">Sonuc bulunamadi</td></tr>
              ) : katilimlar.map(k => (
                <tr key={k.id} className="border-b border-[#2a2a2a] hover:bg-[#222] transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{k.kullanici_adi}</td>
                  <td className="px-4 py-3">
                    <span className="bg-turuncu/15 text-turuncu text-xs px-2 py-1 rounded-md">
                      {k.donem}. donem
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400">{k.ramazan_gunu}. gun</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    {k.instagram_etiket ? (
                      <span className="text-emerald-400 text-xs">2x sans</span>
                    ) : (
                      <span className="text-gray-600 text-xs">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs hidden md:table-cell">{k.ip_adresi}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">
                    {k.olusturma_tarih ? new Date(k.olusturma_tarih).toLocaleString('tr-TR') : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {toplamSayfa > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setSayfa(s => Math.max(1, s - 1))}
            disabled={sayfa === 1}
            className="px-3 py-1.5 rounded-lg bg-[#1a1a1a] text-gray-400 text-sm disabled:opacity-30 cursor-pointer border-none hover:bg-[#222]"
          >
            Onceki
          </button>
          <span className="text-gray-500 text-sm">{sayfa} / {toplamSayfa}</span>
          <button
            onClick={() => setSayfa(s => Math.min(toplamSayfa, s + 1))}
            disabled={sayfa === toplamSayfa}
            className="px-3 py-1.5 rounded-lg bg-[#1a1a1a] text-gray-400 text-sm disabled:opacity-30 cursor-pointer border-none hover:bg-[#222]"
          >
            Sonraki
          </button>
        </div>
      )}
    </div>
  )
}
