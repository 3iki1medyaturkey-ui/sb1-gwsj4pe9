const BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

function getHeaders(): HeadersInit {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
  };
}

export async function adminLogin(
  kullanici_adi: string,
  sifre: string
): Promise<{ ok: boolean; token?: string; expiry?: string; mesaj?: string }> {
  const res = await fetch(`${BASE}/admin-auth`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ kullanici_adi, sifre }),
  });
  return res.json();
}

export async function adminGet<T = unknown>(path: string): Promise<T> {
  const res = await fetch(`${BASE}/admin-api/${path}`, {
    headers: getHeaders(),
  });
  return res.json();
}

export async function adminPost<T = unknown>(
  path: string,
  body: unknown
): Promise<T> {
  const res = await fetch(`${BASE}/admin-api/${path}`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function adminPut<T = unknown>(
  path: string,
  body: unknown
): Promise<T> {
  const res = await fetch(`${BASE}/admin-api/${path}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(body),
  });
  return res.json();
}
