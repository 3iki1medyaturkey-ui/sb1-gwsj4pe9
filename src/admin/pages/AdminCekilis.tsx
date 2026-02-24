import { useState, useEffect } from 'react'
import { adminGet, adminPost } from '../adminApi'

interface Cekilis {
  donem: number
  durum: string
  kazanan_adi: string | null
  maskelenmis_ad: string | null
  katilimci_sayisi: number
  bilet_sayisi: number
  hata_mesaji: string | null
  otomatik_mi: boolean
  cekilis_zamani: string | null
}

export default function AdminCekilis() {
  const [cekilisler, setCekilisler] = useState<Cekilis[]>([])
  const [yukleniyor, setYukleniyor] = useState(true)
  const [islemDonem, setIslemDonem] = useState<number | null>(null)

  async function yukle() {
    setYukleniyor(true)
    try {
      const data = await adminGet<{ data: Cekilis[] }>('cekilis')
      setCekilisler(data.data || [])
    } catch { /* ignore */ }
    setYukleniyor(false)
  }

  useEffect(() => { yukle() }, [])

  async function handleManuelCekilis(donem: number) {
    if (!confirm(`Donem ${donem} icin manuel cekilis yapilacak. Emin misiniz?`)) return
    setIslemDonem(donem)
    try {
      const result = await adminPost<{ ok: boolean; mesaj?: string; kazanan?: string }>('cekilis/manuel', { donem })
      if (result.ok) {
        alert(`Kazanan: ${result.kazanan}`)
        yukle()
      } else {
        alert(result.mesaj || 'Hata olustu')
      }
    } catch {
      alert('Baglanti hatasi')
    }
    setIslemDonem(null)
  }

  function durumRenk(durum: string) {
    switch (durum) {
      case 'tamamlandi': return 'bg-emerald-500/15 text-emerald-400'
      case 'bekliyor': return 'bg-amber-500/15 text-amber-400'
      case 'katilimci_yok': return 'bg-gray-500/15 text-gray-400'
      case 'hata': return 'bg-red-500/15 text-red-400'
      default: return 'bg-gray-500/15 text-gray-500'
    }
  }

  function durumMetin(durum: string) {
    switch (durum) {
      case 'tamamlandi': return 'Tamamlandi'
      case 'bekliyor': return 'Bekliyor'
      case 'katilimci_yok': return 'Katilimci Yok'
      case 'hata': return 'Hata'
      default: return durum
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-gray-400 text-sm">
        Otomatik cekilisler her gun 13:00'te yapilir. Gecen donemleri buradan manuel olarak cekilise alabilirsiniz.
      </p>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a2a]">
                <th className="text-left text-gray-500 font-medium px-4 py-3">Donem</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3">Durum</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3">Kazanan</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Katilimci</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden md:table-cell">Bilet</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Tur</th>
                <th className="text-left text-gray-500 font-medium px-4 py-3 hidden lg:table-cell">Zaman</th>
                <th className="text-right text-gray-500 font-medium px-4 py-3">Islem</th>
              </tr>
            </thead>
            <tbody>
              {yukleniyor ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-500">Yukleniyor...</td></tr>
              ) : cekilisler.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-10 text-gray-500">Henuz cekilis verisi yok</td></tr>
              ) : cekilisler.map(c => (
                <tr key={c.donem} className="border-b border-[#2a2a2a] hover:bg-[#222] transition-colors">
                  <td className="px-4 py-3">
                    <span className="bg-turuncu/15 text-turuncu text-xs px-2 py-1 rounded-md font-bold">
                      {c.donem}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-md ${durumRenk(c.durum)}`}>
                      {durumMetin(c.durum)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-white">
                    {c.maskelenmis_ad || c.kazanan_adi || '-'}
                  </td>
                  <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{c.katilimci_sayisi}</td>
                  <td className="px-4 py-3 text-gray-400 hidden md:table-cell">{c.bilet_sayisi}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">
                    {c.otomatik_mi ? 'Otomatik' : 'Manuel'}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">
                    {c.cekilis_zamani ? new Date(c.cekilis_zamani).toLocaleString('tr-TR') : '-'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {c.durum !== 'tamamlandi' && (
                      <button
                        onClick={() => handleManuelCekilis(c.donem)}
                        disabled={islemDonem === c.donem}
                        className="text-xs px-3 py-1.5 rounded-lg border-none cursor-pointer bg-turuncu/15 text-turuncu hover:bg-turuncu/25 transition-colors disabled:opacity-30"
                      >
                        {islemDonem === c.donem ? 'Cekilisiyor...' : 'Manuel Cekilis'}
                      </button>
                    )}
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
