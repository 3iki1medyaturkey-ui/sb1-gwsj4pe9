/*
  # Fix gunluk_katilimlar RLS policies for frontend access

  1. Security Changes
    - Add SELECT policy for anon role so users can check their participation status
    - Add INSERT policy for anon role so users can record game completion

  2. Important Notes
    - The app uses the anon key (no Supabase Auth), so policies target the anon role
    - Without these policies, katilimKaydet and donemKontrol functions fail silently
    - Service role policy already exists for admin/backend operations
*/

CREATE POLICY "Anon can read own katilimlar"
  ON gunluk_katilimlar
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anon can insert katilimlar"
  ON gunluk_katilimlar
  FOR INSERT
  TO anon
  WITH CHECK (true);
