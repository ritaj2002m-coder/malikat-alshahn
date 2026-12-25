export default async function handler(req, res) {
  const KEY = (process.env.SUPERCARD_KEY || "").trim();
  const CODE = (process.env.ADMIN_CODE || "").trim();
  const BASE = "https://backend.supercard1.com/api/reseller/v1";
  const action = req.query.action;
  const headers = {
    "Authorization": "Bearer " + KEY,
    "Content-Type": "application/json",
    "Accept": "application/json"
  };
  try {
    if (action === "check") {
      return res.json({ hasKey: !!KEY, length: KEY.length, startsWith: KEY.slice(0, 8) });
    }
    if (action === "categories") {
      const r = await fetch(BASE + "/products", { headers });
      return res.status(r.status).json(await r.json());
    }
    if (action === "products") {
      const id = req.query.category_id;
      const r = await fetch(BASE + "/products?category_id=" + encodeURIComponent(id), { headers });
      return res.status(r.status).json(await r.json());
    }
    if (action === "order") {
      if (req.method !== "POST") return res.status(405).json({ message: "خطأ" });
      const { product_id, player_id, code } = req.body || {};
      if (!code || code !== CODE) return res.status(403).json({ message: "كود تأكيد الدفع غلط، تواصل مع المتجر" });
      if (!player_id) return res.status(400).json({ message: "حط آيدي اللاعب" });
      const r = await fetch(BASE + "/orders", { method: "POST", headers, body: JSON.stringify({ product_id, player_id }) });
      const d = await r.json();
      if (!r.ok) return res.status(r.status).json({ message: d.message || "فشل الشحن، تواصل مع المتجر" });
      return res.json({ message: "تم الشحن بنجاح ✅👑", data: d });
    }
    return res.status(400).json({ message: "طلب غير معروف" });
  } catch (e) {
    return res.status(500).json({ message: "صار خطأ في الاتصال، حاول مرة تانية" });
  }
}
