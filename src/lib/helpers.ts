import { IMSAKIYE, KAMPANYA_BASLANGIC, CEKILIS_SAATI } from '../data/imsakiye'

export function getRamazanGunu(now: Date = new Date()): number {
  const start = new Date(KAMPANYA_BASLANGIC)
  start.setHours(0, 0, 0, 0)
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)
  const diffMs = today.getTime() - start.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  return diffDays + 1
}

export function getCurrentDonem(now: Date = new Date()): number {
  const gun = getRamazanGunu(now)
  const saat = now.getHours()
  if (gun <= 0) return 0
  if (gun === 1 && saat < CEKILIS_SAATI) return 1
  if (saat >= CEKILIS_SAATI) return gun
  return gun - 1
}

export function isBefore1300(now: Date = new Date()): boolean {
  return now.getHours() < CEKILIS_SAATI
}

export function getDonemForKatilim(now: Date = new Date()): number {
  const gun = getRamazanGunu(now)
  if (gun <= 0) return 1
  if (now.getHours() < CEKILIS_SAATI) return gun
  return gun + 1
}

export function getBugunImsakiye(now: Date = new Date()) {
  const gun = getRamazanGunu(now)
  if (gun < 1 || gun > 29) return IMSAKIYE[0]
  return IMSAKIYE[gun - 1]
}

export function getIftarCountdown(now: Date = new Date()) {
  const bugun = getBugunImsakiye(now)
  const [saat, dakika] = bugun.iftar.split(':').map(Number)

  const iftarTime = new Date(now)
  iftarTime.setHours(saat, dakika, 0, 0)

  if (now >= iftarTime) {
    const gun = getRamazanGunu(now)
    if (gun >= 29) return { saat: 0, dakika: 0, saniye: 0, gecti: true }
    const yarin = IMSAKIYE[gun] || IMSAKIYE[28]
    const [ys, yd] = yarin.iftar.split(':').map(Number)
    const yarinIftar = new Date(now)
    yarinIftar.setDate(yarinIftar.getDate() + 1)
    yarinIftar.setHours(ys, yd, 0, 0)
    const diff = yarinIftar.getTime() - now.getTime()
    return {
      saat: Math.floor(diff / 3600000),
      dakika: Math.floor((diff % 3600000) / 60000),
      saniye: Math.floor((diff % 60000) / 1000),
      gecti: true,
    }
  }

  const diff = iftarTime.getTime() - now.getTime()
  return {
    saat: Math.floor(diff / 3600000),
    dakika: Math.floor((diff % 3600000) / 60000),
    saniye: Math.floor((diff % 60000) / 1000),
    gecti: false,
  }
}

export function getOrucSuresi(imsak: string, iftar: string): string {
  const [is, id] = imsak.split(':').map(Number)
  const [fs, fd] = iftar.split(':').map(Number)
  let totalMin = (fs * 60 + fd) - (is * 60 + id)
  if (totalMin < 0) totalMin += 1440
  const s = Math.floor(totalMin / 60)
  const d = totalMin % 60
  return `${s} sa ${d} dk`
}

export function maskelIsim(ad: string): string {
  if (ad.length <= 2) return ad[0] + '***'
  return ad.slice(0, 2) + '***' + ad.slice(-1)
}

export function maskelTelefon(tel: string): string {
  if (tel.length < 7) return '****'
  return tel.slice(0, 4) + '***' + tel.slice(-2)
}

export function formatTelefon(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11)
  if (digits.length <= 4) return digits
  if (digits.length <= 7) return digits.slice(0, 4) + ' ' + digits.slice(4)
  if (digits.length <= 9) return digits.slice(0, 4) + ' ' + digits.slice(4, 7) + ' ' + digits.slice(7)
  return digits.slice(0, 4) + ' ' + digits.slice(4, 7) + ' ' + digits.slice(7, 9) + ' ' + digits.slice(9)
}

export function validateKullaniciAdi(ad: string): string | null {
  if (ad.length < 3) return 'En az 3 karakter olmalı'
  if (ad.length > 20) return 'En fazla 20 karakter olabilir'
  if (!/^[a-z0-9_]+$/.test(ad)) return 'Sadece küçük harf, rakam ve alt çizgi kullanılabilir'
  return null
}

export function validateTelefon(tel: string): string | null {
  const digits = tel.replace(/\D/g, '')
  if (digits.length !== 11) return 'Telefon numarası 11 haneli olmalı'
  if (!digits.startsWith('05')) return 'Telefon numarası 05 ile başlamalı'
  return null
}

export function isKampanyaAktif(now: Date = new Date()): boolean {
  const gun = getRamazanGunu(now)
  return gun >= 1 && gun <= 29
}
