import { useState, useEffect } from 'react'
import { getBugunImsakiye, getIftarCountdown, getOrucSuresi } from '../lib/helpers'

export default function ImsakiyeBar() {
  const bugun = getBugunImsakiye()
  const [countdown, setCountdown] = useState(getIftarCountdown())

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getIftarCountdown())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const orucSuresi = getOrucSuresi(bugun.imsak, bugun.iftar)

  return (
    <section
      className="py-5"
      style={{
        background: 'linear-gradient(135deg, #1e1e1e, #2a1e14)',
        borderBottom: '2px solid rgba(232, 122, 30, 0.15)',
      }}
    >
      <div className="max-w-xl mx-auto px-5">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-gray-500 text-xs">İmsak</p>
            <p className="font-[Bebas_Neue] text-white text-3xl mt-1">{bugun.imsak}</p>
          </div>
          <div className="border-x border-white/10">
            <p className="text-turuncu text-xs">Oruç Süresi</p>
            <p className="text-gray-400 text-lg mt-1">{orucSuresi}</p>
          </div>
          <div>
            <p className="text-gray-500 text-xs">İftar</p>
            <p className="font-[Bebas_Neue] text-turuncu text-3xl mt-1">{bugun.iftar}</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-5">
          {[
            { val: String(countdown.saat).padStart(2, '0'), label: 'sa' },
            { val: String(countdown.dakika).padStart(2, '0'), label: 'dk' },
            { val: String(countdown.saniye).padStart(2, '0'), label: 'sn' },
          ].map((item, i) => (
            <div key={item.label} className="flex items-center gap-2">
              {i > 0 && (
                <span className="text-turuncu text-2xl font-bold animate-pulse">:</span>
              )}
              <div
                className="w-[58px] h-[68px] rounded-xl flex flex-col items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #E87A1E, #C45A0B)' }}
              >
                <span className="font-[Bebas_Neue] text-white text-3xl leading-none">{item.val}</span>
                <span className="text-white/60 text-[10px]">{item.label}</span>
              </div>
            </div>
          ))}
        </div>

        <p className="text-gray-500 text-xs text-center mt-2.5">
          {countdown.gecti ? "Yarınki iftara kalan süre" : "İftara kalan süre"} &bull; Konya
        </p>
      </div>
    </section>
  )
}
