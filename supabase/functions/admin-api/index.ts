import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

function jsonRes(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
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

    const url = new URL(req.url);
    const path = url.pathname.replace("/admin-api", "").replace(/^\/+/, "");
    const method = req.method;

    // --- DASHBOARD STATS ---
    if (path === "stats" && method === "GET") {
      const [kullanicilar, katilimlar, kazananlar, cekilisler] =
        await Promise.all([
          supabase
            .from("kullanicilar")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("gunluk_katilimlar")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("kazananlar")
            .select("id", { count: "exact", head: true }),
          supabase
            .from("otomatik_cekilis")
            .select("donem, durum")
            .order("donem", { ascending: true }),
        ]);

      const bugunStr = new Date().toISOString().split("T")[0];
      const { count: bugunKatilim } = await supabase
        .from("gunluk_katilimlar")
        .select("id", { count: "exact", head: true })
        .eq("katilim_tarihi", bugunStr);

      return jsonRes({
        toplam_kullanici: kullanicilar.count || 0,
        toplam_katilim: katilimlar.count || 0,
        toplam_kazanan: kazananlar.count || 0,
        bugun_katilim: bugunKatilim || 0,
        cekilisler: cekilisler.data || [],
      });
    }

    // --- KULLANICILAR ---
    if (path === "kullanicilar" && method === "GET") {
      const page = parseInt(url.searchParams.get("page") || "1");
      const limit = parseInt(url.searchParams.get("limit") || "50");
      const search = url.searchParams.get("search") || "";
      const offset = (page - 1) * limit;

      let query = supabase
        .from("kullanicilar")
        .select("*", { count: "exact" })
        .order("olusturma_tarih", { ascending: false })
        .range(offset, offset + limit - 1);

      if (search) {
        query = query.or(
          `kullanici_adi.ilike.%${search}%,telefon.ilike.%${search}%`
        );
      }

      const { data, count, error } = await query;
      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);
      return jsonRes({ data, toplam: count || 0, sayfa: page });
    }

    if (path.startsWith("kullanicilar/yasakla") && method === "POST") {
      const { kullanici_adi, yasakli, sebep } = await req.json();
      const { error } = await supabase
        .from("kullanicilar")
        .update({
          yasakli,
          yasak_sebebi: yasakli ? sebep || "Admin tarafindan yasaklandi" : null,
        })
        .eq("kullanici_adi", kullanici_adi);

      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);

      await supabase.from("denetim_kaydi").insert({
        islem: yasakli ? "kullanici_yasaklandi" : "kullanici_yasak_kaldirildi",
        yapan: "admin",
        detay: { kullanici_adi, sebep },
      });

      return jsonRes({ ok: true });
    }

    // --- KATILIMLAR ---
    if (path === "katilimlar" && method === "GET") {
      const page = parseInt(url.searchParams.get("page") || "1");
      const limit = parseInt(url.searchParams.get("limit") || "50");
      const donem = url.searchParams.get("donem");
      const offset = (page - 1) * limit;

      let query = supabase
        .from("gunluk_katilimlar")
        .select("*", { count: "exact" })
        .order("olusturma_tarih", { ascending: false })
        .range(offset, offset + limit - 1);

      if (donem) query = query.eq("donem", parseInt(donem));

      const { data, count, error } = await query;
      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);
      return jsonRes({ data, toplam: count || 0, sayfa: page });
    }

    // --- KAZANANLAR ---
    if (path === "kazananlar" && method === "GET") {
      const { data, error } = await supabase
        .from("kazananlar")
        .select("*")
        .order("cekilis_gunu", { ascending: true });

      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);
      return jsonRes({ data });
    }

    if (path.startsWith("kazananlar/teslim") && method === "POST") {
      const { id, teslim_edildi, teslim_sube } = await req.json();
      const updateData: Record<string, unknown> = { teslim_edildi };
      if (teslim_edildi) {
        updateData.teslim_tarih = new Date().toISOString();
        updateData.teslim_sube = teslim_sube || "";
      }
      const { error } = await supabase
        .from("kazananlar")
        .update(updateData)
        .eq("id", id);

      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);
      return jsonRes({ ok: true });
    }

    // --- CEKILIS ---
    if (path === "cekilis" && method === "GET") {
      const { data, error } = await supabase
        .from("otomatik_cekilis")
        .select("*")
        .order("donem", { ascending: true });

      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);
      return jsonRes({ data });
    }

    if (path === "cekilis/manuel" && method === "POST") {
      const { donem } = await req.json();

      const { data: mevcutKazanan } = await supabase
        .from("kazananlar")
        .select("id")
        .eq("cekilis_gunu", donem)
        .maybeSingle();

      if (mevcutKazanan) {
        return jsonRes(
          { ok: false, mesaj: "Bu donem icin zaten kazanan var" },
          400
        );
      }

      const { data: katilimlar } = await supabase
        .from("gunluk_katilimlar")
        .select("kullanici_adi, instagram_etiket")
        .eq("donem", donem);

      if (!katilimlar || katilimlar.length === 0) {
        return jsonRes(
          { ok: false, mesaj: "Bu donemde katilimci yok" },
          400
        );
      }

      const biletler: string[] = [];
      for (const k of katilimlar) {
        biletler.push(k.kullanici_adi);
        if (k.instagram_etiket) biletler.push(k.kullanici_adi);
      }

      const kazananAdi = biletler[Math.floor(Math.random() * biletler.length)];

      const { data: kazananBilgi } = await supabase
        .from("kullanicilar")
        .select("kullanici_adi, telefon")
        .eq("kullanici_adi", kazananAdi)
        .maybeSingle();

      if (!kazananBilgi) {
        return jsonRes({ ok: false, mesaj: "Kazanan bilgisi bulunamadi" }, 500);
      }

      const maskeliAd =
        kazananBilgi.kullanici_adi.length <= 2
          ? kazananBilgi.kullanici_adi[0] + "***"
          : kazananBilgi.kullanici_adi.slice(0, 2) +
            "***" +
            kazananBilgi.kullanici_adi.slice(-1);
      const maskeliTel =
        kazananBilgi.telefon.length < 7
          ? "****"
          : kazananBilgi.telefon.slice(0, 4) +
            "***" +
            kazananBilgi.telefon.slice(-2);

      const iftarGunu = Math.min(donem + 1, 30);

      const TARIHLER: Record<number, string> = {
        1: "2026-02-19", 2: "2026-02-20", 3: "2026-02-21", 4: "2026-02-22",
        5: "2026-02-23", 6: "2026-02-24", 7: "2026-02-25", 8: "2026-02-26",
        9: "2026-02-27", 10: "2026-02-28", 11: "2026-03-01", 12: "2026-03-02",
        13: "2026-03-03", 14: "2026-03-04", 15: "2026-03-05", 16: "2026-03-06",
        17: "2026-03-07", 18: "2026-03-08", 19: "2026-03-09", 20: "2026-03-10",
        21: "2026-03-11", 22: "2026-03-12", 23: "2026-03-13", 24: "2026-03-14",
        25: "2026-03-15", 26: "2026-03-16", 27: "2026-03-17", 28: "2026-03-18",
        29: "2026-03-19", 30: "2026-03-20",
      };

      const { error: kazananError } = await supabase
        .from("kazananlar")
        .insert({
          cekilis_gunu: donem,
          kazanilan_iftar_gunu: iftarGunu,
          kazanilan_iftar_tarihi: TARIHLER[iftarGunu] || TARIHLER[29],
          kullanici_adi: kazananBilgi.kullanici_adi,
          maskelenmis_ad: maskeliAd,
          maskelenmis_tel: maskeliTel,
          odul: "2 Kisilik Iftar Menusu",
        });

      if (kazananError)
        return jsonRes({ ok: false, mesaj: kazananError.message }, 500);

      await supabase.from("otomatik_cekilis").upsert({
        donem,
        durum: "tamamlandi",
        kazanan_adi: kazananBilgi.kullanici_adi,
        maskelenmis_ad: maskeliAd,
        katilimci_sayisi: katilimlar.length,
        bilet_sayisi: biletler.length,
        otomatik_mi: false,
        cekilis_zamani: new Date().toISOString(),
      });

      await supabase.from("denetim_kaydi").insert({
        islem: "manuel_cekilis",
        yapan: "admin",
        detay: {
          donem,
          kazanan: kazananBilgi.kullanici_adi,
          katilimci: katilimlar.length,
          bilet: biletler.length,
        },
      });

      return jsonRes({
        ok: true,
        kazanan: kazananBilgi.kullanici_adi,
        maskelenmis_ad: maskeliAd,
        katilimci: katilimlar.length,
      });
    }

    // --- OYUN AYARLARI ---
    if (path === "oyun-ayarlari" && method === "GET") {
      const { data, error } = await supabase
        .from("oyun_ayarlari")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);
      return jsonRes({ data });
    }

    if (path === "oyun-ayarlari" && method === "PUT") {
      const body = await req.json();
      const { error } = await supabase
        .from("oyun_ayarlari")
        .update({
          ...body,
          guncelleme_tarih: new Date().toISOString(),
          guncelleyen: "admin",
        })
        .eq("id", 1);

      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);

      await supabase.from("denetim_kaydi").insert({
        islem: "oyun_ayarlari_guncellendi",
        yapan: "admin",
        detay: body,
      });

      return jsonRes({ ok: true });
    }

    // --- DENETIM KAYDI ---
    if (path === "denetim" && method === "GET") {
      const limit = parseInt(url.searchParams.get("limit") || "50");
      const { data, error } = await supabase
        .from("denetim_kaydi")
        .select("*")
        .order("olusturma_tarih", { ascending: false })
        .limit(limit);

      if (error) return jsonRes({ ok: false, mesaj: error.message }, 500);
      return jsonRes({ data });
    }

    return jsonRes({ ok: false, mesaj: "Bulunamadi" }, 404);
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
