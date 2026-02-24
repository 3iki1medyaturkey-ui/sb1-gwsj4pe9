import { useState, useEffect } from 'react'
import { adminGet } from '../adminApi'

interface Stats {
  toplam_kullanici: number
  toplam_katilim: number
  toplam_kazanan: number
  bugun_katilim: number
  cekilisler: Array<{
    donem: number
    durum: string
    kazanan_adi?: string
    maskelenmis_ad?: string
    katilimci_sayisi: number
  }>
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  async function loadStats() {
    try {
      const data = await adminGet<Stats>('stats')
      setStats(data)
    } catch { /* ignore */ }
    setYukleniyor(false)
  }

  if (yukleniyor) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-2 border-turuncu border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!stats) return <p className="text-gray-400">Veriler yuklenemedi.</p>

  const statCards = [
    { label: 'Toplam Kullanici', value: stats.toplam_kullanici, color: 'from-blue-500 to-blue-700' },
    { label: 'Toplam Katilim', value: stats.toplam_katilim, color: 'from-emerald-500 to-emerald-700' },
    { label: 'Toplam Kazanan', value: stats.toplam_kazanan, color: 'from-turuncu to-turuncu-koyu' },
    { label: 'Bugun Katilim', value: stats.bugun_katilim, color: 'from-amber-500 to-amber-700' },
  ]

  const tamamlanan = stats.cekilisler.filter(c => c.durum === 'tamamlandi').length
  const bekleyen = stats.cekilisler.filter(c => c.durum === 'bekliyor').length

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => (
          <div key={card.label} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5">
            <p className="text-gray-500 text-xs">{card.label}</p>
            <p className={`text-3xl font-bold mt-2 bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Cekilis Durumu</h3>
          <div className="flex gap-6">
            <div className="text-center">
              <p className="text-3xl font-bold text-emerald-400">{tamamlanan}</p>
              <p className="text-gray-500 text-xs mt-1">Tamamlanan</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-amber-400">{bekleyen}</p>
              <p className="text-gray-500 text-xs mt-1">Bekleyen</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-gray-400">{29 - tamamlanan - bekleyen}</p>
              <p className="text-gray-500 text-xs mt-1">Diger</p>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Son Kazananlar</h3>
          <div className="space-y-2 max-h-[200px] overflow-y-auto">
            {stats.cekilisler
              .filter(c => c.durum === 'tamamlandi')
              .reverse()
              .slice(0, 5)
              .map(c => (
                <div key={c.donem} className="flex items-center justify-between py-2 border-b border-[#2a2a2a] last:border-0">
                  <div>
                    <span className="text-turuncu text-sm font-bold">Donem {c.donem}</span>
                    <span className="text-gray-500 text-xs ml-2">{c.katilimci_sayisi} katilimci</span>
                  </div>
                  <span className="text-white text-sm">{c.maskelenmis_ad || c.kazanan_adi}</span>
                </div>
              ))}
            {tamamlanan === 0 && <p className="text-gray-500 text-sm">Henuz kazanan yok</p>}
          </div>
        </div>
      </div>

      <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4">29 Gunluk Cekilis Takvimi</h3>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {Array.from({ length: 29 }, (_, i) => {
            const donem = i + 1
            const cekilis = stats.cekilisler.find(c => c.donem === donem)
            const durum = cekilis?.durum || 'bekliyor'
            return (
              <div
                key={donem}
                className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs border ${
                  durum === 'tamamlandi'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : durum === 'katilimci_yok'
                    ? 'bg-red-500/10 border-red-500/30 text-red-400'
                    : durum === 'hata'
                    ? 'bg-red-500/10 border-red-500/30 text-red-400'
                    : 'bg-[#111] border-[#2a2a2a] text-gray-500'
                }`}
                title={durum === 'tamamlandi' ? `Kazanan: ${cekilis?.maskelenmis_ad}` : durum}
              >
                <span className="font-bold">{donem}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
