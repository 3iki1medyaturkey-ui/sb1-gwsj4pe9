import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

const KAMPANYA_BASLANGIC = new Date("2026-02-19T00:00:00+03:00");
const CEKILIS_SAATI = 13;

const IMSAKIYE_TARIHLERI: Record<number, string> = {
  1: "2026-02-19",
  2: "2026-02-20",
  3: "2026-02-21",
  4: "2026-02-22",
  5: "2026-02-23",
  6: "2026-02-24",
  7: "2026-02-25",
  8: "2026-02-26",
  9: "2026-02-27",
  10: "2026-02-28",
  11: "2026-03-01",
  12: "2026-03-02",
  13: "2026-03-03",
  14: "2026-03-04",
  15: "2026-03-05",
  16: "2026-03-06",
  17: "2026-03-07",
  18: "2026-03-08",
  19: "2026-03-09",
  20: "2026-03-10",
  21: "2026-03-11",
  22: "2026-03-12",
  23: "2026-03-13",
  24: "2026-03-14",
  25: "2026-03-15",
  26: "2026-03-16",
  27: "2026-03-17",
  28: "2026-03-18",
  29: "2026-03-19",
};

function getRamazanGunu(now: Date): number {
  const start = new Date(KAMPANYA_BASLANGIC);
  start.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const diffMs = today.getTime() - start.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

function getCurrentDonem(now: Date): number {
  const gun = getRamazanGunu(now);
  const saat = now.getHours();
  if (gun <= 0) return 0;
  if (gun === 1 && saat < CEKILIS_SAATI) return 1;
  if (saat >= CEKILIS_SAATI) return gun;
  return gun - 1;
}

function maskelIsim(ad: string): string {
  if (ad.length <= 2) return ad[0] + "***";
  return ad.slice(0, 2) + "***" + ad.slice(-1);
}

function maskelTelefon(tel: string): string {
  if (tel.length < 7) return "****";
  return tel.slice(0, 4) + "***" + tel.slice(-2);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const nowUtc = new Date();
    const nowTurkey = new Date(
      nowUtc.toLocaleString("en-US", { timeZone: "Europe/Istanbul" })
    );
    const donem = getCurrentDonem(nowTurkey);

    if (donem <= 0 || donem > 29) {
      return new Response(
        JSON.stringify({ ok: false, mesaj: "Kampanya aktif degil" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: cekilisKaydi } = await supabase
      .from("otomatik_cekilis")
      .select("donem, durum")
      .eq("donem", donem)
      .maybeSingle();

    if (cekilisKaydi?.durum === "tamamlandi") {
      return new Response(
        JSON.stringify({
          ok: true,
          mesaj: `Donem ${donem} cekilisi zaten yapildi`,
          donem,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: katilimlar } = await supabase
      .from("gunluk_katilimlar")
      .select("kullanici_adi, instagram_etiket")
      .eq("donem", donem);

    if (!katilimlar || katilimlar.length === 0) {
      await supabase
        .from("otomatik_cekilis")
        .upsert({
          donem,
          durum: "katilimci_yok",
          katilimci_sayisi: 0,
          bilet_sayisi: 0,
          hata_mesaji: "Bu donemde katilimci yok",
          otomatik_mi: true,
          cekilis_zamani: new Date().toISOString(),
        });

      return new Response(
        JSON.stringify({
          ok: false,
          mesaj: "Bu donemde katilimci yok",
          donem,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const biletler: string[] = [];
    for (const k of katilimlar) {
      biletler.push(k.kullanici_adi);
      if (k.instagram_etiket) {
        biletler.push(k.kullanici_adi);
      }
    }

    const randomIndex = Math.floor(Math.random() * biletler.length);
    const kazananAdi = biletler[randomIndex];

    const { data: kazananBilgi } = await supabase
      .from("kullanicilar")
      .select("kullanici_adi, telefon")
      .eq("kullanici_adi", kazananAdi)
      .maybeSingle();

    if (!kazananBilgi) {
      await supabase
        .from("otomatik_cekilis")
        .upsert({
          donem,
          durum: "hata",
          hata_mesaji: "Kazanan kullanici bilgisi bulunamadi",
          katilimci_sayisi: katilimlar.length,
          bilet_sayisi: biletler.length,
          otomatik_mi: true,
          cekilis_zamani: new Date().toISOString(),
        });

      return new Response(
        JSON.stringify({ ok: false, mesaj: "Kazanan bilgisi bulunamadi" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const maskeliAd = maskelIsim(kazananBilgi.kullanici_adi);
    const maskeliTel = maskelTelefon(kazananBilgi.telefon);
    const iftarGunu = Math.min(donem + 1, 30);
    const iftarTarihi = IMSAKIYE_TARIHLERI[iftarGunu] || IMSAKIYE_TARIHLERI[29];

    const { error: kazananError } = await supabase
      .from("kazananlar")
      .insert({
        cekilis_gunu: donem,
        kazanilan_iftar_gunu: iftarGunu,
        kazanilan_iftar_tarihi: iftarTarihi,
        kullanici_adi: kazananBilgi.kullanici_adi,
        maskelenmis_ad: maskeliAd,
        maskelenmis_tel: maskeliTel,
        odul: "2 Kisilik Iftar Menusu",
      });

    if (kazananError) {
      await supabase
        .from("otomatik_cekilis")
        .upsert({
          donem,
          durum: "hata",
          hata_mesaji: kazananError.message,
          katilimci_sayisi: katilimlar.length,
          bilet_sayisi: biletler.length,
          otomatik_mi: true,
          cekilis_zamani: new Date().toISOString(),
        });

      return new Response(
        JSON.stringify({ ok: false, mesaj: kazananError.message }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    await supabase
      .from("otomatik_cekilis")
      .upsert({
        donem,
        durum: "tamamlandi",
        kazanan_adi: kazananBilgi.kullanici_adi,
        maskelenmis_ad: maskeliAd,
        katilimci_sayisi: katilimlar.length,
        bilet_sayisi: biletler.length,
        otomatik_mi: true,
        cekilis_zamani: new Date().toISOString(),
      });

    await supabase.from("denetim_kaydi").insert({
      islem: "otomatik_cekilis",
      yapan: "sistem",
      detay: {
        donem,
        kazanan: kazananBilgi.kullanici_adi,
        katilimci_sayisi: katilimlar.length,
        bilet_sayisi: biletler.length,
        iftar_gunu: iftarGunu,
        iftar_tarihi: iftarTarihi,
      },
    });

    return new Response(
      JSON.stringify({
        ok: true,
        mesaj: `Donem ${donem} cekilisi tamamlandi`,
        donem,
        kazanan: maskeliAd,
        katilimci: katilimlar.length,
        bilet: biletler.length,
        iftar_gunu: iftarGunu,
        iftar_tarihi: iftarTarihi,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        mesaj: err instanceof Error ? err.message : "Beklenmeyen hata",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
