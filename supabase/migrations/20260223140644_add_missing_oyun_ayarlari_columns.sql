/*
  # Add missing oyun_ayarlari columns

  1. Modified Tables
    - `oyun_ayarlari`
      - Add `tantuni_sayisi` (integer, default 7) - number of tantuni to catch
      - Add `tantuni_omur_ms` (integer, default 3500) - tantuni lifespan in ms
      - Add `diger_omur_ms` (integer, default 3000) - other item lifespan in ms
      - Add `maks_oge` (integer, default 10) - max items on screen
      - Add `tantuni_olasilik` (integer, default 45) - tantuni spawn probability %
      - Add `hak_sayisi` (integer, default 3) - number of lives

  2. Important Notes
    - These columns are required by the frontend game component
    - Existing columns are preserved
    - Default values match the application defaults
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'oyun_ayarlari' AND column_name = 'tantuni_sayisi'
  ) THEN
    ALTER TABLE oyun_ayarlari ADD COLUMN tantuni_sayisi INTEGER DEFAULT 7;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'oyun_ayarlari' AND column_name = 'tantuni_omur_ms'
  ) THEN
    ALTER TABLE oyun_ayarlari ADD COLUMN tantuni_omur_ms INTEGER DEFAULT 3500;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'oyun_ayarlari' AND column_name = 'diger_omur_ms'
  ) THEN
    ALTER TABLE oyun_ayarlari ADD COLUMN diger_omur_ms INTEGER DEFAULT 3000;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'oyun_ayarlari' AND column_name = 'maks_oge'
  ) THEN
    ALTER TABLE oyun_ayarlari ADD COLUMN maks_oge INTEGER DEFAULT 10;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'oyun_ayarlari' AND column_name = 'tantuni_olasilik'
  ) THEN
    ALTER TABLE oyun_ayarlari ADD COLUMN tantuni_olasilik INTEGER DEFAULT 45;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'oyun_ayarlari' AND column_name = 'hak_sayisi'
  ) THEN
    ALTER TABLE oyun_ayarlari ADD COLUMN hak_sayisi INTEGER DEFAULT 3;
  END IF;
END $$;

UPDATE oyun_ayarlari
SET
  tantuni_sayisi = COALESCE(tantuni_sayisi, 7),
  tantuni_omur_ms = COALESCE(tantuni_omur_ms, 3500),
  diger_omur_ms = COALESCE(diger_omur_ms, 3000),
  maks_oge = COALESCE(maks_oge, 10),
  tantuni_olasilik = COALESCE(tantuni_olasilik, 45),
  hak_sayisi = COALESCE(hak_sayisi, 3)
WHERE id = 1;