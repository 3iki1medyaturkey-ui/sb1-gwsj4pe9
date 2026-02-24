import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { IMSAKIYE } from '../data/imsakiye'
import { getRamazanGunu } from '../lib/helpers'

export default function Takvim() {
  const { kazananlar } = useApp()
  const bugunGun = getRamazanGunu()
  const [seciliGun, setSeciliGun] = useState<number | null>(null)

  function getKazanan(gun: number) {
    return kazananlar.find(k => k.kazanilan_iftar_gunu === gun + 1)
  }

  function kartDurumu(gun: number) {
    const kazanan = getKazanan(gun)
    if (kazanan) return 'kazanan'
    if (gun === bugunGun) return 'bugun'
    if (gun < bugunGun) return 'gecmis'
    if (IMSAKIYE[gun - 1]?.kadir) return 'kadir'
    return 'gelecek'
  }

  const seciliKazanan = seciliGun ? getKazanan(seciliGun) : null
  const seciliImsakiye = seciliGun ? IMSAKIYE[seciliGun - 1] : null

  return (
    <section id="takvim" className="px-5 md:px-8 pb-16">
      <div className="text-center mb-6">
        <h2 className="font-[Bebas_Neue] text-3xl">
          <span className="text-white">RAMAZAN </span>
          <span className="text-turuncu">TAKV&#304;M&#304;</span>
        </h2>
        <p className="text-gray-500 text-xs mt-2">
          Her g&#252;n kat&#305;l &bull; Kazananlar 13:00'te &bull; #173tantuniav&#305;
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-2.5 max-w-4xl mx-auto">
        {IMSAKIYE.map((gn) => {
          const durum = kartDurumu(gn.gun)
          const kazanan = getKazanan(gn.gun)

          return (
            <div
              key={gn.gun}
              className={`relative min-h-[120px] rounded-xl p-3 flex flex-col cursor-pointer transition-all hover:scale-[1.02]
                ${durum === 'kazanan' ? 'bg-kart-aktif border border-turuncu/30 border-l-[3px] border-l-turuncu' : ''}
                ${durum === 'bugun' ? 'bg-kart-aktif border-2 animate-[border-pulse_2s_ease-in-out_infinite]' : ''}
                ${durum === 'gecmis' ? 'bg-kart border border-cerceve' : ''}
                ${durum === 'gelecek' ? 'bg-arkaplan border border-[#2a2a2a] opacity-30 hover:scale-100' : ''}
                ${durum === 'kadir' ? 'bg-kart border border-cerceve' : ''}
              `}
              onClick={() => {
                if (kazanan) setSeciliGun(gn.gun)
              }}
            >
              <div className="flex justify-between items-start">
                <span className="font-[Bebas_Neue] text-2xl text-white/80">{gn.gun}</span>
                {durum === 'kazanan' && <span className="text-turuncu text-xs">&#10003;</span>}
                {durum === 'bugun' && (
                  <span className="bg-turuncu text-white text-[9px] px-1.5 py-0.5 rounded-md font-bold">BUG&#220;N</span>
                )}
                {durum === 'gelecek' && <span className="text-xs">&#128274;</span>}
                {gn.kadir && <span className="text-xs">&#10024;</span>}
              </div>

              <p className="text-[10px] text-gray-500 mt-1">{gn.tarih}</p>
              <p className="text-[10px] text-gray-500">{gn.gunAdi}</p>

              <p className="text-xs text-white mt-2">&#9770; {gn.iftar}</p>

              <div className="flex-grow" />

              <div className="border-t border-white/[0.06] pt-1.5 mt-2">
                {kazanan ? (
                  <p className="text-[11px] text-turuncu font-bold truncate">
                    &#127942; {kazanan.maskelenmis_ad}
                  </p>
                ) : durum === 'bugun' ? (
                  <p className="text-[10px] text-turuncu">Kat&#305;l&#305;m a&#231;&#305;k!</p>
                ) : durum === 'gecmis' ? (
                  <p className="text-[10px] text-gray-600">&mdash;</p>
                ) : (
                  <p className="text-[10px] text-gray-600">&nbsp;</p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-center gap-6 mt-6 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-turuncu" />
          Kazananlar belli
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-turuncu shadow-[0_0_8px_rgba(232,122,30,0.6)]" />
          Bug&#252;n etkin
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-gray-600" />
          Yak&#305;nda
        </div>
      </div>

      {seciliGun && seciliKazanan && seciliImsakiye && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
          onClick={() => setSeciliGun(null)}
        >
          <div
            className="bg-kart w-full sm:max-w-[480px] rounded-t-3xl sm:rounded-2xl p-8 animate-[slideUp_0.3s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-xs uppercase">Ramazan</p>
                <p className="font-[Bebas_Neue] text-white text-4xl">{seciliGun}. G&#220;N</p>
                <p className="text-gray-500 text-sm">
                  {seciliImsakiye.tarih} &bull; &#304;ftar {seciliImsakiye.iftar}
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  {seciliGun > 1 ? `${seciliGun - 1}. d\u00f6nem \u00e7ekili\u015finden se\u00e7ildi` : '1. d\u00f6nem \u00e7ekili\u015finden se\u00e7ildi'}
                </p>
              </div>
              <button
                onClick={() => setSeciliGun(null)}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-turuncu cursor-pointer bg-transparent border-none text-xl"
              >
                &#10005;
              </button>
            </div>

            <div className="bg-kart-aktif rounded-xl p-4 mt-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">&#127869;&#65039;</span>
                <div>
                  <p className="text-white font-bold text-lg">{seciliKazanan.maskelenmis_ad}</p>
                  <p className="text-gray-500 text-sm">{seciliKazanan.maskelenmis_tel}</p>
                </div>
              </div>
              <span className="bg-turuncu text-white text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap">
                2 K&#304;&#350;&#304;L&#304;K &#304;FTAR
              </span>
            </div>

            <p className="text-gray-400 text-sm mt-3">
              &#214;d&#252;l: 2 Ki&#351;ilik &#304;ftar Men&#252;s&#252; &bull; 173 &#350;ubeleri
            </p>
            <p className="text-turuncu text-sm mt-1">#173tantuniav&#305;</p>
          </div>
        </div>
      )}
    </section>
  )
}
