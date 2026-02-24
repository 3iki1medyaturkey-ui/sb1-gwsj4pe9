import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { getDonemForKatilim, getRamazanGunu } from '../lib/helpers'

interface Kullanici {
  kullanici_adi: string
  telefon: string
}

interface Kazanan {
  cekilis_gunu: number
  kazanilan_iftar_gunu: number
  kazanilan_iftar_tarihi: string
  kullanici_adi: string
  maskelenmis_ad: string
  maskelenmis_tel: string
  odul: string
}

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

const DEFAULT_OYUN_AYARLARI: OyunAyarlari = {
  tantuni_sayisi: 7,
  belirme_hizi_ms: 800,
  tantuni_omur_ms: 3500,
  diger_omur_ms: 3000,
  maks_oge: 10,
  tantuni_olasilik: 45,
  hak_sayisi: 3,
  oyun_alani_yukseklik: 350,
}

interface AppState {
  kullanici: Kullanici | null
  kazananlar: Kazanan[]
  oyunAyarlari: OyunAyarlari
  buDonemKatildi: boolean
  yasakli: boolean
  yukleniyor: boolean
  setKullanici: (k: Kullanici | null) => void
  kayitOl: (ad: string, tel: string) => Promise<{ ok: boolean; hata?: string }>
  katilimKaydet: (instagramEtiket?: boolean) => Promise<{ ok: boolean; hata?: string }>
  kazananlariYukle: () => Promise<void>
  donemKontrol: () => Promise<void>
  cikisYap: () => void
}

const AppContext = createContext<AppState | null>(null)

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [kullanici, setKullanici] = useState<Kullanici | null>(null)
  const [kazananlar, setKazananlar] = useState<Kazanan[]>([])
  const [oyunAyarlari, setOyunAyarlari] = useState<OyunAyarlari>(DEFAULT_OYUN_AYARLARI)
  const [buDonemKatildi, setBuDonemKatildi] = useState(false)
  const [yasakli, setYasakli] = useState(false)
  const [yukleniyor, setYukleniyor] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('173_kullanici')
    if (saved) {
      try {
        setKullanici(JSON.parse(saved))
      } catch { /* ignore */ }
    }
    kazananlariYukle()
    oyunAyarlariYukle()
    setYukleniyor(false)
  }, [])

  useEffect(() => {
    if (kullanici) {
      localStorage.setItem('173_kullanici', JSON.stringify(kullanici))
      donemKontrol()
      yasakKontrol()
    }
  }, [kullanici])

  async function oyunAyarlariYukle() {
    try {
      const { data } = await supabase
        .from('oyun_ayarlari')
        .select('*')
        .eq('id', 1)
        .maybeSingle()
      if (data) {
        setOyunAyarlari({
          tantuni_sayisi: data.tantuni_sayisi ?? DEFAULT_OYUN_AYARLARI.tantuni_sayisi,
          belirme_hizi_ms: data.belirme_hizi_ms ?? DEFAULT_OYUN_AYARLARI.belirme_hizi_ms,
          tantuni_omur_ms: data.tantuni_omur_ms ?? DEFAULT_OYUN_AYARLARI.tantuni_omur_ms,
          diger_omur_ms: data.diger_omur_ms ?? DEFAULT_OYUN_AYARLARI.diger_omur_ms,
          maks_oge: data.maks_oge ?? DEFAULT_OYUN_AYARLARI.maks_oge,
          tantuni_olasilik: data.tantuni_olasilik ?? DEFAULT_OYUN_AYARLARI.tantuni_olasilik,
          hak_sayisi: data.hak_sayisi ?? DEFAULT_OYUN_AYARLARI.hak_sayisi,
          oyun_alani_yukseklik: data.oyun_alani_yukseklik ?? DEFAULT_OYUN_AYARLARI.oyun_alani_yukseklik,
        })
      }
    } catch { /* use defaults */ }
  }

  const kazananlariYukle = useCallback(async () => {
    try {
      const { data } = await supabase
        .from('kazananlar')
        .select('*')
        .order('cekilis_gunu', { ascending: true })
      if (data) setKazananlar(data)
    } catch { /* ignore */ }
  }, [])

  const donemKontrol = useCallback(async () => {
    if (!kullanici) return
    try {
      const donem = getDonemForKatilim()
      const { data } = await supabase
        .from('gunluk_katilimlar')
        .select('id')
        .eq('kullanici_adi', kullanici.kullanici_adi)
        .eq('donem', donem)
        .maybeSingle()
      setBuDonemKatildi(!!data)
    } catch { /* ignore */ }
  }, [kullanici])

  async function yasakKontrol() {
    if (!kullanici) return
    try {
      const { data } = await supabase
        .from('kullanicilar')
        .select('yasakli')
        .eq('kullanici_adi', kullanici.kullanici_adi)
        .maybeSingle()
      if (data?.yasakli) {
        setYasakli(true)
      }
    } catch { /* ignore */ }
  }

  async function kayitOl(ad: string, tel: string): Promise<{ ok: boolean; hata?: string }> {
    try {
      const cleanTel = tel.replace(/\D/g, '')

      const { data: existing } = await supabase
        .from('kullanicilar')
        .select('kullanici_adi, telefon, yasakli')
        .eq('kullanici_adi', ad)
        .maybeSingle()

      if (existing) {
        if (existing.yasakli) {
          setYasakli(true)
          return { ok: false, hata: 'Güvenlik ihlali tespit edildi' }
        }
        setKullanici({ kullanici_adi: existing.kullanici_adi, telefon: existing.telefon })
        return { ok: true }
      }

      const { error } = await supabase
        .from('kullanicilar')
        .insert({
          kullanici_adi: ad,
          telefon: cleanTel,
          ip_adresi: '0.0.0.0',
          kvkk_onay: true,
          kvkk_tarih: new Date().toISOString(),
        })

      if (error) return { ok: false, hata: error.message }

      setKullanici({ kullanici_adi: ad, telefon: cleanTel })
      return { ok: true }
    } catch {
      return { ok: false, hata: 'Bir hata oluştu. Lütfen tekrar deneyin.' }
    }
  }

  async function katilimKaydet(instagramEtiket = false): Promise<{ ok: boolean; hata?: string }> {
    if (!kullanici) return { ok: false, hata: 'Giriş yapmalısınız' }

    const donem = getDonemForKatilim()
    const gun = getRamazanGunu()

    try {
      const { data: existing } = await supabase
        .from('gunluk_katilimlar')
        .select('id')
        .eq('kullanici_adi', kullanici.kullanici_adi)
        .eq('donem', donem)
        .maybeSingle()

      if (existing) {
        setBuDonemKatildi(true)
        return { ok: false, hata: 'Bu dönemde zaten katıldınız. Sonraki dönem 13:00\'te başlar.' }
      }

      const { error } = await supabase
        .from('gunluk_katilimlar')
        .insert({
          kullanici_adi: kullanici.kullanici_adi,
          ramazan_gunu: gun,
          donem,
          katilim_tarihi: new Date().toISOString().split('T')[0],
          instagram_etiket: instagramEtiket,
          oyun_tamamlandi: true,
          ip_adresi: '0.0.0.0',
        })

      if (error) return { ok: false, hata: error.message }

      setBuDonemKatildi(true)
      return { ok: true }
    } catch {
      return { ok: false, hata: 'Bir hata oluştu. Lütfen tekrar deneyin.' }
    }
  }

  function cikisYap() {
    localStorage.removeItem('173_kullanici')
    setKullanici(null)
    setBuDonemKatildi(false)
    setYasakli(false)
  }

  return (
    <AppContext.Provider
      value={{
        kullanici,
        kazananlar,
        oyunAyarlari,
        buDonemKatildi,
        yasakli,
        yukleniyor,
        setKullanici,
        kayitOl,
        katilimKaydet,
        kazananlariYukle,
        donemKontrol,
        cikisYap,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}
