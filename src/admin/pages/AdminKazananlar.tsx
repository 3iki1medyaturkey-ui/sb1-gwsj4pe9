import { useState, useEffect } from 'react'
import { adminGet, adminPost } from '../adminApi'
import { SUBELER } from '../../data/imsakiye'

interface Kazanan {
  id: string
  cekilis_gunu: number
  kazanilan_iftar_gunu: number
  kazanilan_iftar_tarihi: string
  kullanici_adi: string
  maskelenmis_ad: string
  maskelenmis_tel: string
  odul: string
  teslim_edildi: boolean
  teslim_tarih: string | null
  teslim_sube: string | null
  sms_gonderildi: boolean
  olusturma_tarih: string
}

export default function AdminKazananlar() {
  const [kazananlar, setKazananlar] = useState<Kazanan[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)

  async function yukle() {
    setYukleniyor(true)
    try {
      const data = await adminGet<{ data: Kazanan[] }>('kazananlar')
      setKazananlar(data.data || [])
    } catch { /* ignore */ }
    setYukleniyor(false)
  }

  useEffect(() => { yukle() }, [])

  async function handleTeslim(id: string, teslim_edildi: boolean) {
    let teslim_sube = ''
    if (teslim_edildi) {
      const secim = prompt(`Teslim subesi:\n${SUBELER.map((s, i) => `${i + 1}. ${s.ad}`).join('\n')}\n\nSube numarasi girin:`)
      if (!secim) return
      const idx = parseInt(secim) - 1
      teslim_sube = SUBELER[idx]?.ad || secim
    }
    await adminPost('kazananlar/teslim', { id, teslim_edildi, teslim_sube })
    yukle()
  }

  const teslimEdilen = kazananlar.filter(k => k.teslim_edildi).length

  return (
    <div className="space-y-5">
      <div className="flex gap-4 items-center">
        <p className="text-gray-400 text-sm">{kazananlar.length} kazanan</p>
        <span className="text-emerald-400 text-sm">{teslimEdilen} teslim edildi</span>
        <span className="text-amber-400 text-sm">{kazananlar.length - teslimEdilen} bekliyor</span>
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a2a]">
                <th className="text-left text-gray-500 font-medium px-4 py-3">Donem</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3">Kazanan</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Iftar Gunu</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Iftar Tarihi</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3">Teslim</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Sube</th>
                <th className="text-right text-gray-500 font-medium px-4 py-3">Islem</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-500">Yukleniyor...</td></tr>
              ) : kazananlar.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-gray-500">Henuz kazanan yok</td></tr>
              ) : kazananlar.map(k => (
                <tr key={k.id} className="border-b border-[#2a2a2a] hover:bg-[#222] transition-colors">
                  <td className="px-4 py-3">
                    <span className="bg-turuncu/15 text-turuncu text-xs px-2 py-1 rounded-md font-bold">
                      {k.cekilis_gunu}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-white font-medium">{k.kullanici_adi}</p>
                    <p className="text-gray-500 text-xs">{k.maskelenmis_tel}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{k.kazanilan_iftar_gunu}. gun</td>
                  <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{k.kazanilan_iftar_tarihi}</td>
                  <td className="px-4 py-3">
                    {k.teslim_edildi ? (
                      <span className="bg-emerald-500/15 text-emerald-400 text-xs px-2 py-1 rounded-md">Teslim Edildi</span>
                    ) : (
                      <span className="bg-amber-500/15 text-amber-400 text-xs px-2 py-1 rounded-md">Bekliyor</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell">{k.teslim_sube || '-'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleTeslim(k.id, !k.teslim_edildi)}
                      className={`text-xs px-3 py-1.5 rounded-lg border-none cursor-pointer transition-colors ${
                        k.teslim_edildi
                          ? 'bg-amber-500/15 text-amber-400 hover:bg-amber-500/25'
                          : 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                      }`}
                    >
                      {k.teslim_edildi ? 'Geri Al' : 'Teslim Et'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
