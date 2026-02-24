import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { kullanici_adi, sifre } = await req.json();

    if (!kullanici_adi || !sifre) {
      return new Response(
        JSON.stringify({ ok: false, mesaj: "Kullanici adi ve sifre gerekli" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: ayarlar } = await supabase
      .from("admin_ayarlar")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (!ayarlar) {
      return new Response(
        JSON.stringify({ ok: false, mesaj: "Sistem hatasi" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const { data: admin } = await supabase
      .from("admin_kullanici")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (!admin) {
      return new Response(
        JSON.stringify({ ok: false, mesaj: "Sistem hatasi" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (admin.kilitli_kadar) {
      const kilitZaman = new Date(admin.kilitli_kadar);
      if (kilitZaman > new Date()) {
        const kalanDk = Math.ceil(
          (kilitZaman.getTime() - Date.now()) / 60000
        );
        return new Response(
          JSON.stringify({
            ok: false,
            mesaj: `Hesap kilitli. ${kalanDk} dakika sonra tekrar deneyin.`,
          }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      await supabase
        .from("admin_kullanici")
        .update({ basarisiz_giris: 0, kilitli_kadar: null })
        .eq("id", 1);
    }

    if (
      kullanici_adi !== admin.kullanici_adi ||
      sifre !== admin.sifre_hash
    ) {
      const yeniDeneme = (admin.basarisiz_giris || 0) + 1;
      const updateData: Record<string, unknown> = {
        basarisiz_giris: yeniDeneme,
      };

      if (yeniDeneme >= (ayarlar.maks_deneme || 3)) {
        const kilitSuresi = (ayarlar.kilit_suresi_dk || 15) * 60 * 1000;
        updateData.kilitli_kadar = new Date(
          Date.now() + kilitSuresi
        ).toISOString();
      }

      await supabase
        .from("admin_kullanici")
        .update(updateData)
        .eq("id", 1);

      await supabase.from("denetim_kaydi").insert({
        islem: "admin_giris_basarisiz",
        yapan: kullanici_adi,
        detay: { deneme: yeniDeneme },
      });

      return new Response(
        JSON.stringify({ ok: false, mesaj: "Hatali kullanici adi veya sifre" }),
        {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    await supabase
      .from("admin_kullanici")
      .update({ basarisiz_giris: 0, kilitli_kadar: null })
      .eq("id", 1);

    const token = crypto.randomUUID() + "-" + crypto.randomUUID();
    const expiry = new Date(
      Date.now() + (ayarlar.oturum_suresi_saat || 24) * 60 * 60 * 1000
    ).toISOString();

    await supabase.from("denetim_kaydi").insert({
      islem: "admin_giris_basarili",
      yapan: kullanici_adi,
      detay: { oturum_suresi_saat: ayarlar.oturum_suresi_saat || 24 },
    });

    return new Response(
      JSON.stringify({
        ok: true,
        token,
        expiry,
        kullanici_adi: admin.kullanici_adi,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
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
