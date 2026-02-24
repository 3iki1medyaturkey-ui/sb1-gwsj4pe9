interface SplashProps {
  onKatil: () => void
}

export default function Splash({ onKatil }: SplashProps) {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center px-5 py-12 relative overflow-hidden">
      <div className="absolute inset-0 bg-[#111]" />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url(https://www.173.com.tr/slider/hakkimizda.png)`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
      <div className="absolute inset-0">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-turuncu animate-[sparkle_3s_ease-in-out_infinite]"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-lg">
        <img
          src="https://www.173.com.tr/slider/hakkimizda.png"
          alt="173 Tantuni"
          className="max-w-[280px] w-full drop-shadow-2xl animate-[scaleIn_0.6s_ease-out]"
          onError={(e) => { e.currentTarget.style.display = 'none' }}
        />

        <div className="mt-10">
          <h1 className="font-[Bebas_Neue] text-turuncu text-5xl md:text-6xl tracking-[4px] animate-[fadeInUp_0.5s_ease-out_0.2s_both]">
            #173tantuniav&#305;
          </h1>
          <p className="text-white text-base mt-3 animate-[fadeIn_0.5s_ease-out_0.4s_both]">
            Bu Ramazan 173'te Tantuni Av&#305; var.
          </p>
          <p className="text-gray-400 text-sm mt-1 animate-[fadeIn_0.5s_ease-out_0.5s_both]">
            Oyuna kat&#305;l, &#231;ift ki&#351;ilik iftar kazanma &#351;ans&#305; yakala.
          </p>
        </div>

        <div className="mt-10">
          <p className="font-[Poppins] font-extrabold text-turuncu text-2xl animate-[fadeInUp_0.5s_ease-out_0.6s_both]">
            &#304;ftar bizden, arkada&#351;&#305;n senden!
          </p>
          <p className="text-turuncu/40 text-sm mt-3">
            #&#304;ftarBizdenArkada&#351;Senden
          </p>
        </div>

        <button
          onClick={onKatil}
          className="mt-12 bg-gradient-to-br from-turuncu to-turuncu-koyu text-white text-xl font-bold py-5 px-16 rounded-2xl cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-transform"
          style={{ animation: 'fadeInUp 0.5s ease-out 0.8s both, pulse-glow 2s ease-in-out 1.3s infinite' }}
        >
          HEMEN KATIL
        </button>

        <p className="text-gray-500 text-xs mt-4">
          &#220;cretsiz - G&#252;nde 1 hak - 29 g&#252;n
        </p>
        <p className="text-turuncu/30 text-xs mt-3">
          www.173tantuniavi.com
        </p>
      </div>
    </section>
  )
}
