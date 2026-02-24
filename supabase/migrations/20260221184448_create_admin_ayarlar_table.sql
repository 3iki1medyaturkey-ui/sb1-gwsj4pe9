/*
  # Admin Ayarları Tablosu

  1. Yeni Tablo
    - `admin_ayarlar` - Admin giriş bilgileri ve site ayarları
      - `id` (integer, birincil anahtar, varsayılan: 1)
      - `kullanici_adi` (text, zorunlu) - Admin kullanıcı adı
      - `sifre` (text, zorunlu) - Admin şifresi
      - `oturum_suresi_saat` (integer, varsayılan: 24)
      - `kilit_suresi_dk` (integer, varsayılan: 15)
      - `maks_deneme` (integer, varsayılan: 3)
      - `guncelleme_tarih` (timestamptz, varsayılan: now())

  2. Güvenlik
    - RLS etkin
    - Sadece okuma ve güncelleme izni (anon)

  3. Varsayılan Veriler
    - kullanici_adi: admin
    - sifre: 173ramazan2026!
*/

CREATE TABLE IF NOT EXISTS admin_ayarlar (
  id INTEGER PRIMARY KEY DEFAULT 1,
  kullanici_adi TEXT NOT NULL DEFAULT 'admin',
  sifre TEXT NOT NULL DEFAULT '173ramazan2026!',
  oturum_suresi_saat INTEGER DEFAULT 24,
  kilit_suresi_dk INTEGER DEFAULT 15,
  maks_deneme INTEGER DEFAULT 3,
  guncelleme_tarih TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE admin_ayarlar ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin ayarları okuma"
  ON admin_ayarlar
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Admin ayarları güncelleme"
  ON admin_ayarlar
  FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

INSERT INTO admin_ayarlar (id, kullanici_adi, sifre)
VALUES (1, 'admin', '173ramazan2026!')
ON CONFLICT (id) DO NOTHING;
