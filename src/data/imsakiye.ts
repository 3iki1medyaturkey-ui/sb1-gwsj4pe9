export interface ImsakiyeGun {
  gun: number
  tarih: string
  gunAdi: string
  imsak: string
  iftar: string
  kadir?: boolean
}

export const IMSAKIYE: ImsakiyeGun[] = [
  { gun: 1,  tarih: "19 Şubat",  gunAdi: "Perşembe",  imsak: "06:08", iftar: "18:39" },
  { gun: 2,  tarih: "20 Şubat",  gunAdi: "Cuma",       imsak: "06:06", iftar: "18:40" },
  { gun: 3,  tarih: "21 Şubat",  gunAdi: "Cumartesi",  imsak: "06:05", iftar: "18:41" },
  { gun: 4,  tarih: "22 Şubat",  gunAdi: "Pazar",      imsak: "06:04", iftar: "18:43" },
  { gun: 5,  tarih: "23 Şubat",  gunAdi: "Pazartesi",  imsak: "06:03", iftar: "18:44" },
  { gun: 6,  tarih: "24 Şubat",  gunAdi: "Salı",       imsak: "06:02", iftar: "18:45" },
  { gun: 7,  tarih: "25 Şubat",  gunAdi: "Çarşamba",   imsak: "06:00", iftar: "18:46" },
  { gun: 8,  tarih: "26 Şubat",  gunAdi: "Perşembe",   imsak: "05:59", iftar: "18:47" },
  { gun: 9,  tarih: "27 Şubat",  gunAdi: "Cuma",       imsak: "05:58", iftar: "18:48" },
  { gun: 10, tarih: "28 Şubat",  gunAdi: "Cumartesi",  imsak: "05:56", iftar: "18:49" },
  { gun: 11, tarih: "1 Mart",    gunAdi: "Pazar",      imsak: "05:55", iftar: "18:50" },
  { gun: 12, tarih: "2 Mart",    gunAdi: "Pazartesi",  imsak: "05:54", iftar: "18:51" },
  { gun: 13, tarih: "3 Mart",    gunAdi: "Salı",       imsak: "05:52", iftar: "18:52" },
  { gun: 14, tarih: "4 Mart",    gunAdi: "Çarşamba",   imsak: "05:51", iftar: "18:53" },
  { gun: 15, tarih: "5 Mart",    gunAdi: "Perşembe",   imsak: "05:49", iftar: "18:54" },
  { gun: 16, tarih: "6 Mart",    gunAdi: "Cuma",       imsak: "05:48", iftar: "18:55" },
  { gun: 17, tarih: "7 Mart",    gunAdi: "Cumartesi",  imsak: "05:46", iftar: "18:56" },
  { gun: 18, tarih: "8 Mart",    gunAdi: "Pazar",      imsak: "05:45", iftar: "18:57" },
  { gun: 19, tarih: "9 Mart",    gunAdi: "Pazartesi",  imsak: "05:44", iftar: "18:58" },
  { gun: 20, tarih: "10 Mart",   gunAdi: "Salı",       imsak: "05:42", iftar: "18:59" },
  { gun: 21, tarih: "11 Mart",   gunAdi: "Çarşamba",   imsak: "05:40", iftar: "19:00" },
  { gun: 22, tarih: "12 Mart",   gunAdi: "Perşembe",   imsak: "05:39", iftar: "19:01" },
  { gun: 23, tarih: "13 Mart",   gunAdi: "Cuma",       imsak: "05:37", iftar: "19:02" },
  { gun: 24, tarih: "14 Mart",   gunAdi: "Cumartesi",  imsak: "05:36", iftar: "19:02" },
  { gun: 25, tarih: "15 Mart",   gunAdi: "Pazar",      imsak: "05:34", iftar: "19:03" },
  { gun: 26, tarih: "16 Mart",   gunAdi: "Pazartesi",  imsak: "05:33", iftar: "19:04", kadir: true },
  { gun: 27, tarih: "17 Mart",   gunAdi: "Salı",       imsak: "05:31", iftar: "19:05" },
  { gun: 28, tarih: "18 Mart",   gunAdi: "Çarşamba",   imsak: "05:30", iftar: "19:06" },
  { gun: 29, tarih: "19 Mart",   gunAdi: "Perşembe",   imsak: "05:28", iftar: "19:07" },
]

export const KAMPANYA_BASLANGIC = new Date(2026, 1, 19)
export const KAMPANYA_BITIS = new Date(2026, 2, 19)
export const BAYRAM_TARIHI = new Date(2026, 2, 20)
export const CEKILIS_SAATI = 13

export const SUBELER = [
  { ad: "İstanbul Yolu", adres: "Horozluhan Mah Ayazlar Sk No:4/6 Selçuklu" },
  { ad: "Beyşehir", adres: "Hocacihan Mah. Beyşehir Cad. No:128/A Selçuklu" },
  { ad: "Meram", adres: "Melihşah Mah. Akkonak Sok. No:9/A Meram" },
  { ad: "Bosna", adres: "Bosna Hersek Mh. Osmanlı Cad. Kıvılcım AVM No:1/P" },
  { ad: "Enttepe AVM", adres: "Kalenderhane Mah. Ankara Cd. No:70 Karatay" },
]
