import { useApp } from '../context/AppContext'
import { getDonemForKatilim, getRamazanGunu, isBefore1300 } from '../lib/helpers'
import { IMSAKIYE } from '../data/imsakiye'

interface KatilimOnayProps {
  onKapat: () => void
}

export default function KatilimOnay({ onKapat }: KatilimOnayProps) {
  const { kullanici } = useApp()
  const now = new Date()
  const donem = getDonemForKatilim(now)
  const gun = getRamazanGunu(now)
  const before13 = isBefore1300(now)

  const iftarGunu = Math.min(donem + 1, 30)
  const iftarImsakiye = IMSAKIYE[Math.min(iftarGunu - 1, 28)]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-5">
      <div className="glass-card max-w-[420px] w-full p-8 text-center animate-[scaleIn_0.3s_ease-out]">
        <span className="text-5xl">&#127881;</span>

        <h2 className="text-white text-2xl font-bold mt-5">
          Tantuni Av&#305;n&#305; Tamamlad&#305;n!
        </h2>
        <p className="text-gray-400 mt-2">
          Bu d&#246;nemin &#231;ekili&#351;ine dahilsin
        </p>
        <p className="text-turuncu font-bold mt-1">
          {before13 ? "Bug\u00fcn 13:00'te kazanan belli olacak!" : "Yar\u0131n 13:00'te kazanan belli olacak!"}
        </p>

        <div className="bg-[#1a1a1a] rounded-xl p-5 mt-7 text-left space-y-3.5">
          {[
            ['Kullan\u0131c\u0131', kullanici?.kullanici_adi || ''],
            ['D\u00f6nem', `${donem}. d\u00f6nem`],
            ['Ramazan g\u00fcn\u00fc', `${gun}. g\u00fcn`],
            ['Kazan\u0131lacak \u00f6d\u00fcl', '2 Ki\u015filik \u0130ftar'],
            ['\u0130ftar tarihi', `${iftarImsakiye.tarih} ${iftarImsakiye.gunAdi.slice(0, 3)}`],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between items-center text-sm">
              <span className="text-gray-400">{label}</span>
              <span className={
                label === 'Kazan\u0131lacak \u00f6d\u00fcl' || label === '\u0130ftar tarihi'
                  ? 'text-turuncu font-bold'
                  : 'text-white'
              }>
                {value}
              </span>
            </div>
          ))}
        </div>

        <a
          href="https://www.instagram.com/173tantunikokorec"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full mt-6 text-white font-bold py-3.5 rounded-2xl text-center no-underline"
          style={{ background: 'linear-gradient(45deg, #833AB4, #FD1D1D, #F77737)' }}
        >
          Arkada&#351;&#305;n&#305; Etiketle &rarr; 2 Kat &#350;ans
        </a>

        <button
          onClick={onKapat}
          className="w-full mt-3 bg-transparent border-2 border-turuncu text-turuncu font-bold py-3.5 rounded-2xl cursor-pointer hover:bg-turuncu/10 transition-colors"
        >
          TAKV&#304;M&#304; G&#214;R
        </button>

        <p className="text-gray-500 text-xs mt-5">
          Her g&#252;n 13:00'ten sonra yeni d&#246;nem ba&#351;lar!
        </p>
        <p className="text-turuncu/40 text-xs mt-1.5">
          #173tantuniav&#305; #&#304;ftarBizdenArkada&#351;Senden
        </p>
      </div>
    </div>
  )
}
