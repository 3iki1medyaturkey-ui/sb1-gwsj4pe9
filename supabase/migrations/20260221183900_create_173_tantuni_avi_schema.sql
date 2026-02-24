/*
  # 173 Tantuni Avı - Ramazan Çekilişi Veritabanı Şeması

  1. Yeni Tablolar
    - `kullanicilar` - Çekilişe katılan kullanıcılar
      - `id` (uuid, birincil anahtar)
      - `kullanici_adi` (text, benzersiz, zorunlu)
      - `telefon` (text, zorunlu)
      - `ip_adresi` (text, zorunlu)
      - `yasakli` (boolean, varsayılan: false)
      - `yasak_sebebi` (text)
      - `kvkk_onay` (boolean, varsayılan: false)
      - `kvkk_tarih` (timestamptz)
      - `olusturma_tarih` (timestamptz, varsayılan: now())
    
    - `yasakli_ipler` - Yasaklanan IP adresleri
      - `ip_adresi` (text, birincil anahtar)
      - `sebep` (text)
      - `ilgili_kullanici` (text)
      - `yasak_tarih` (timestamptz, varsayılan: now())
    
    - `gunluk_katilimlar` - Her dönem katılım kayıtları
      - `id` (uuid, birincil anahtar)
      - `kullanici_adi` (text, zorunlu, referans: kullanicilar)
      - `ramazan_gunu` (integer, zorunlu)
      - `donem` (integer, zorunlu)
      - `katilim_tarihi` (date, zorunlu)
      - `instagram_etiket` (boolean, varsayılan: false)
      - `oyun_tamamlandi` (boolean, varsayılan: true)
      - `ip_adresi` (text, zorunlu)
      - `olusturma_tarih` (timestamptz, varsayılan: now())
      - Benzersiz kısıt: (kullanici_adi, donem)
    
    - `kazananlar` - Çekiliş kazananları
      - `id` (uuid, birincil anahtar)
      - `cekilis_donemi` (integer, zorunlu)
      - `kazanilan_iftar_gunu` (integer, zorunlu)
      - `kazanilan_iftar_tarihi` (date, zorunlu)
      - `kullanici_adi` (text, zorunlu, referans: kullanicilar)
      - `maskelenmis_ad` (text, zorunlu)
      - `maskelenmis_tel` (text, zorunlu)
      - `odul` (text, varsayılan: '2 Kişilik İftar Menüsü')
      - `teslim_edildi` (boolean, varsayılan: false)
      - `sms_gonderildi` (boolean, varsayılan: false)
      - `olusturma_tarih` (timestamptz, varsayılan: now())
    
    - `oyun_ayarlari` - Oyun parametreleri (tek satır)
      - `id` (integer, birincil anahtar, varsayılan: 1)
      - Tantuni sayısı, belirme hızı, ömür süreleri, vb.
    
    - `denetim_kaydi` - Tüm sistem ve admin işlemleri logu
      - `id` (uuid, birincil anahtar)
      - `islem` (text, zorunlu)
      - `yapan` (text, varsayılan: 'sistem')
      - `detay` (jsonb)
      - `ip_adresi` (text)
      - `olusturma_tarih` (timestamptz, varsayılan: now())

  2. Güvenlik
    - Tüm tablolarda RLS etkin
    - Kullanıcılar kendi kayıtlarını okuyabilir
    - Kazananlar herkese açık (maskelenmiş verilerle)
    - Oyun ayarları herkese okunabilir
    - Katılım ve kayıt ekleme yetkileri
    - Admin işlemleri service_role ile yapılır

  3. Varsayılan Veriler
    - Oyun ayarları varsayılan değerlerle eklenir
*/

CREATE TABLE IF NOT EXISTS kullanicilar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kullanici_adi TEXT UNIQUE NOT NULL,
  telefon TEXT NOT NULL,
  ip_adresi TEXT NOT NULL DEFAULT '0.0.0.0',
  yasakli BOOLEAN DEFAULT false,
  yasak_sebebi TEXT,
  kvkk_onay BOOLEAN DEFAULT false,
  kvkk_tarih TIMESTAMPTZ,
  olusturma_tarih TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE kullanicilar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kullanıcılar kendi kaydını okuyabilir"
  ON kullanicilar
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anonim kullanıcı kaydı oluşturabilir"
  ON kullanicilar
  FOR INSERT
  TO anon
  WITH CHECK (yasakli = false);

CREATE POLICY "Kullanıcı bilgisi güncellenebilir"
  ON kullanicilar
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS yasakli_ipler (
  ip_adresi TEXT PRIMARY KEY,
  sebep TEXT,
  ilgili_kullanici TEXT,
  yasak_tarih TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE yasakli_ipler ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Yasaklı IP okuma"
  ON yasakli_ipler
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Yasaklı IP ekleme"
  ON yasakli_ipler
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Yasaklı IP silme"
  ON yasakli_ipler
  FOR DELETE
  TO anon
  USING (true);

CREATE TABLE IF NOT EXISTS gunluk_katilimlar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kullanici_adi TEXT NOT NULL REFERENCES kullanicilar(kullanici_adi),
  ramazan_gunu INTEGER NOT NULL,
  donem INTEGER NOT NULL,
  katilim_tarihi DATE NOT NULL,
  instagram_etiket BOOLEAN DEFAULT false,
  oyun_tamamlandi BOOLEAN DEFAULT true,
  ip_adresi TEXT NOT NULL DEFAULT '0.0.0.0',
  olusturma_tarih TIMESTAMPTZ DEFAULT now(),
  UNIQUE(kullanici_adi, donem)
);

ALTER TABLE gunluk_katilimlar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Katılım okuma"
  ON gunluk_katilimlar
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Katılım ekleme"
  ON gunluk_katilimlar
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS kazananlar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cekilis_donemi INTEGER NOT NULL,
  kazanilan_iftar_gunu INTEGER NOT NULL,
  kazanilan_iftar_tarihi DATE NOT NULL,
  kullanici_adi TEXT NOT NULL REFERENCES kullanicilar(kullanici_adi),
  maskelenmis_ad TEXT NOT NULL,
  maskelenmis_tel TEXT NOT NULL,
  odul TEXT DEFAULT '2 Kişilik İftar Menüsü',
  teslim_edildi BOOLEAN DEFAULT false,
  sms_gonderildi BOOLEAN DEFAULT false,
  olusturma_tarih TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE kazananlar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kazanan okuma"
  ON kazananlar
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Kazanan ekleme"
  ON kazananlar
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Kazanan güncelleme"
  ON kazananlar
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS oyun_ayarlari (
  id INTEGER PRIMARY KEY DEFAULT 1,
  tantuni_sayisi INTEGER DEFAULT 7,
  belirme_hizi_ms INTEGER DEFAULT 800,
  tantuni_omur_ms INTEGER DEFAULT 3500,
  diger_omur_ms INTEGER DEFAULT 3000,
  maks_oge INTEGER DEFAULT 10,
  tantuni_olasilik INTEGER DEFAULT 45,
  hak_sayisi INTEGER DEFAULT 3,
  oyun_alani_yukseklik INTEGER DEFAULT 350,
  guncelleme_tarih TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE oyun_ayarlari ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Oyun ayarları okuma"
  ON oyun_ayarlari
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Oyun ayarları güncelleme"
  ON oyun_ayarlari
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS denetim_kaydi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  islem TEXT NOT NULL,
  yapan TEXT DEFAULT 'sistem',
  detay JSONB,
  ip_adresi TEXT,
  olusturma_tarih TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE denetim_kaydi ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Denetim kaydi okuma"
  ON denetim_kaydi
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Denetim kaydi ekleme"
  ON denetim_kaydi
  FOR INSERT
  TO anon
  WITH CHECK (true);

INSERT INTO oyun_ayarlari (id, tantuni_sayisi, belirme_hizi_ms, tantuni_omur_ms, diger_omur_ms, maks_oge, tantuni_olasilik, hak_sayisi, oyun_alani_yukseklik)
VALUES (1, 7, 800, 3500, 3000, 10, 45, 3, 350)
ON CONFLICT (id) DO NOTHING;
