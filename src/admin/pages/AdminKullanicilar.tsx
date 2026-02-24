import { useState, useEffect, useCallback } from 'react'
import { adminGet, adminPost } from '../adminApi'

interface Kullanici {
  id: string
  kullanici_adi: string
  telefon: string
  ip_adresi: string
  yasakli: boolean
  yasak_sebebi: string | null
  kvkk_onay: boolean
  olusturma_tarih: string
}

export default function AdminKullanicilar() {
  const [kullanicilar, setKullanicilar] = useState<Kullanici[]>([])
  const [toplam, setToplam] = useState(0)
  const [sayfa, setSayfa] = useState(1)
  const [arama, setArama] = useState('')
  const [yukleniyor, setYukleniyor] = useState(true)

  const yukle = useCallback(async () => {
    setYukleniyor(true)
    try {
      const data = await adminGet<{ data: Kullanici[]; toplam: number }>(
        `kullanicilar?page=${sayfa}&limit=30&search=${encodeURIComponent(arama)}`
      )
      setKullanicilar(data.data || [])
      setToplam(data.toplam || 0)
    } catch { /* ignore */ }
    setYukleniyor(false)
  }, [sayfa, arama])

  useEffect(() => { yukle() }, [yukle])

  async function handleYasakla(kullanici_adi: string, yasakli: boolean) {
    const sebep = yasakli ? prompt('Yasak sebebi:') : undefined
    if (yasakli && !sebep) return
    await adminPost('kullanicilar/yasakla', { kullanici_adi, yasakli, sebep })
    yukle()
  }

  const toplamSayfa = Math.ceil(toplam / 30)

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <p className="text-gray-400 text-sm">{toplam} kullanici</p>
        <input
          type="text"
          value={arama}
          onChange={e => { setArama(e.target.value); setSayfa(1) }}
          placeholder="Kullanici adi veya telefon ara..."
          className="w-full sm:w-72 h-10 bg-[#111] border border-[#333] rounded-lg px-3 text-white text-sm placeholder:text-gray-600 focus:border-turuncu focus:outline-none"
        />
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a2a]">
                <th className="text-left text-gray-500 font-medium px-4 py-3">Kullanici Adi</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3">Telefon</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden md:table-cell">IP</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden md:table-cell">KVKK</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3">Durum</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Tarih</th>
                <th className="text-right text-gray-500 font-medium px-4 py-3">Islem</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-500">Yukleniyor...</td></tr>
              ) : kullanicilar.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-500">Sonuc bulunamadi</td></tr>
              ) : kullanicilar.map(k => (
                <tr key={k.id} className="border-b border-[#2a2a2a] hover:bg-[#222] transition-colors">
                  <td className="px-4 py-3 text-white font-medium">{k.kullanici_adi}</td>
                  <td className="px-4 py-3 text-gray-400">{k.telefon}</td>
                  <td className="px-4 py-3 text-gray-500 hidden md:table-cell font-mono text-xs">{k.ip_adresi}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={k.kvkk_onay ? 'text-emerald-400' : 'text-red-400'}>
                      {k.kvkk_onay ? 'Evet' : 'Hayir'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {k.yasakli ? (
                      <span className="bg-red-500/15 text-red-400 text-xs px-2 py-1 rounded-md" title={k.yasak_sebebi || ''}>
                        Yasakli
                      </span>
                    ) : (
                      <span className="bg-emerald-500/15 text-emerald-400 text-xs px-2 py-1 rounded-md">Aktif</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">
                    {k.olusturma_tarih ? new Date(k.olusturma_tarih).toLocaleDateString('tr-TR') : '-'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleYasakla(k.kullanici_adi, !k.yasakli)}
                      className={`text-xs px-3 py-1.5 rounded-lg border-none cursor-pointer transition-colors ${
                        k.yasakli
                          ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                          : 'bg-red-500/15 text-red-400 hover:bg-red-500/25'
                      }`}
                    >
                      {k.yasakli ? 'Yasak Kaldir' : 'Yasakla'}
                    </button>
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
            className="px-3 py-1.5 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] text-gray-400 text-sm disabled:opacity-30 cursor-pointer border-none hover:bg-[#222]"
          >
            Onceki
          </button>
          <span className="text-gray-500 text-sm">{sayfa} / {toplamSayfa}</span>
          <button
            onClick={() => setSayfa(s => Math.min(toplamSayfa, s + 1))}
            disabled={sayfa === toplamSayfa}
            className="px-3 py-1.5 rounded-lg bg-[#1a1a1a] border border-[#2a2a2a] text-gray-400 text-sm disabled:opacity-30 cursor-pointer border-none hover:bg-[#222]"
          >
            Sonraki
          </button>
        </div>
      )}
    </div>
  )
}
