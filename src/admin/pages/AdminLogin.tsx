import { useState } from 'react'
import { useAdmin } from '../AdminContext'
import { adminLogin } from '../adminApi'

export default function AdminLogin() {
  const { girisYap } = useAdmin()
  const [kullaniciAdi, setKullaniciAdi] = useState('')
  const [sifre, setSifre] = useState('')
  const [yukleniyor, setYukleniyor] = useState(false)
  const [hata, setHata] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!kullaniciAdi || !sifre || yukleniyor) return
    setYukleniyor(true)
    setHata('')

    try {
      const result = await adminLogin(kullaniciAdi, sifre)
      if (result.ok && result.token && result.expiry) {
        girisYap({
          token: result.token,
          expiry: result.expiry,
          kullanici_adi: kullaniciAdi,
        })
      } else {
        setHata(result.mesaj || 'Giris basarisiz')
      }
    } catch {
      setHata('Baglanti hatasi')
    }
    setYukleniyor(false)
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center px-5">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[400px] bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-8"
      >
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-turuncu to-turuncu-koyu flex items-center justify-center">
            <span className="text-white text-xl font-bold">173</span>
          </div>
        </div>

        <h1 className="text-white text-xl font-bold text-center mt-5">Admin Girisi</h1>
        <p className="text-gray-500 text-sm text-center mt-1">Tantuni Avi Yonetim Paneli</p>

        <div className="mt-8 space-y-4">
          <div>
            <label className="text-gray-400 text-xs block mb-1.5">Kullanici Adi</label>
            <input
              type="text"
              value={kullaniciAdi}
              onChange={e => setKullaniciAdi(e.target.value)}
              className="w-full h-12 bg-[#111] border border-[#333] rounded-xl px-4 text-white placeholder:text-gray-600 focus:border-turuncu focus:outline-none transition-colors"
              placeholder="admin"
            />
          </div>
          <div>
            <label className="text-gray-400 text-xs block mb-1.5">Sifre</label>
            <input
              type="password"
              value={sifre}
              onChange={e => setSifre(e.target.value)}
              className="w-full h-12 bg-[#111] border border-[#333] rounded-xl px-4 text-white placeholder:text-gray-600 focus:border-turuncu focus:outline-none transition-colors"
              placeholder="Sifrenizi girin"
            />
          </div>
        </div>

        {hata && (
          <p className="text-red-400 text-sm text-center mt-4">{hata}</p>
        )}

        <button
          type="submit"
          disabled={!kullaniciAdi || !sifre || yukleniyor}
          className="w-full mt-6 bg-gradient-to-br from-turuncu to-turuncu-koyu text-white font-bold py-3.5 rounded-xl disabled:opacity-30 cursor-pointer hover:opacity-90 transition-opacity border-none"
        >
          {yukleniyor ? 'Giris yapiliyor...' : 'GIRIS YAP'}
        </button>

        <p className="text-gray-600 text-[10px] text-center mt-6">
          173 Tantuni Avi Admin Paneli
        </p>
      </form>
    </div>
  )
}
