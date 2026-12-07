// services/websiteGenerator.js
// Payment ke baad customer ki REAL website banata hai.
//
//  1) generateFinalWebsite(state) -> TURANT, AI ke bina, professional website (siteEngine.js):
//     responsive design, working menu/cart/booking/WhatsApp order, reviews, FAQ, map, admin demo.
//  2) generateAIWebsite(state)    -> AI customer ke brief se STRUCTURED CONTENT (copy, menu/services,
//     prices, reviews, FAQs) likhta hai, aur wahi engine usse render karta hai. Layout/functionality
//     hamesha tested rehti hai; AI sirf content behtar banata hai.
import { callLLM, hasBackupProvider } from "./llmClient.js";
import { buildContent, renderSite, detectKindKey } from "./siteEngine.js";

function siteKey(state) {
  const base = `${state.contactNumber || "x"}_${state.businessName || state.business || "site"}`;
  let h = 0;
  for (let i = 0; i < base.length; i++) h = (h * 31 + base.charCodeAt(i)) >>> 0;
  return `s${h.toString(36)}`;
}

// ---------- 1) Turant ----------
export async function generateFinalWebsite(state) {
  const { content, themeKey } = buildContent(state, null);
  return renderSite(content, themeKey, siteKey(state));
}

// ---------- 2) AI se content ----------
const clip = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);

function sanitizeAiContent(raw) {
  if (!raw || typeof raw !== "object") return null;
  const out = {};

  if (raw.heroTitle) out.heroTitle = clip(raw.heroTitle, 70);
  if (raw.heroSub) out.heroSub = clip(raw.heroSub, 200);
  if (raw.about) out.about = clip(raw.about, 520);

  if (Array.isArray(raw.highlights)) {
    const h = raw.highlights.slice(0, 3).map((x) => [clip(x && (x.title || x[0]), 40), clip(x && (x.text || x.desc || x[1]), 90)]).filter((x) => x[0] && x[1]);
    if (h.length === 3) out.highlights = h;
  }

  if (Array.isArray(raw.stats)) {
    const s = raw.stats.slice(0, 4).map((x) => [clip(x && (x.value || x[0]), 10), clip(x && (x.label || x[1]), 24)]).filter((x) => x[0] && x[1]);
    if (s.length === 4) out.stats = s;
  }

  if (Array.isArray(raw.categories)) {
    const cats = [];
    for (const c of raw.categories.slice(0, 6)) {
      const name = clip(c && c.name, 30);
      const items = (Array.isArray(c && c.items) ? c.items : []).slice(0, 8).map((it) => {
        const price = Number(it && it.price);
        const diet = it && (it.diet === "veg" || it.diet === "non") ? it.diet : "";
        return {
          name: clip(it && it.name, 60),
          desc: clip(it && (it.desc || it.description), 130),
          price: isFinite(price) && price > 0 && price < 1000000 ? Math.round(price) : 0,
          diet,
          popular: !!(it && it.popular)
        };
      }).filter((it) => it.name && it.price > 0);
      if (name && items.length >= 2) cats.push({ name, items });
    }
    if (cats.length >= 2) out.categories = cats;
  }

  if (Array.isArray(raw.testimonials)) {
    const t = raw.testimonials.slice(0, 4).map((x) => [clip(x && x.name, 30), clip(x && (x.text || x.review), 200), Math.min(5, Math.max(3, Number(x && x.rating) || 5))]).filter((x) => x[0] && x[1]);
    if (t.length >= 3) out.testimonials = t;
  }

  if (Array.isArray(raw.faqs)) {
    const f = raw.faqs.slice(0, 6).map((x) => [clip(x && (x.q || x.question), 110), clip(x && (x.a || x.answer), 260)]).filter((x) => x[0] && x[1]);
    if (f.length >= 3) out.faqs = f;
  }

  return Object.keys(out).length ? out : null;
}

export async function generateAIWebsite(state) {

  if (!hasBackupProvider()) return null;

  const kindKey = detectKindKey(state);
  const brief = String(state.websiteBrief || "").slice(0, 3800);

  const system = `You are a senior copywriter and information architect for local-business websites in India. Return ONLY one JSON object (no markdown, no commentary) with real, specific, realistic content for the business described. Rules:
- Natural, polished English suitable for a premium local business website. No placeholders like [Name]. No lorem ipsum.
- Keys: heroTitle (max 7 words, punchy), heroSub (max 25 words), about (max 70 words, mention the city if known), highlights (exactly 3 objects {title, text}), stats (exactly 4 objects {value, label}, e.g. {"value":"10+","label":"Years of taste"}), categories (3 to 5 objects {name, items}; each with 4 to 6 items {name, desc (max 18 words), price (number in INR), diet ("veg" | "non" | "" ), popular (boolean)}), testimonials (exactly 3 objects {name, text, rating 4-5}), faqs (exactly 4 objects {q, a}).
- Menu/services/products must match the business type and cuisine/services given, use realistic Indian prices that respect any price range in the brief, and use diet only for food items.
- If the customer's brief lists specific features or items, reflect them. Never invent phone numbers, addresses or awards.`;

  const user = `Business type guess: ${kindKey}
Business name: ${state.businessName || state.business || "Local business"}
City: ${state.city || ""}
Address: ${state.businessAddress || ""}
Cuisine / services: ${state.cuisineOrServices || ""}
Opening hours: ${state.openingHours || ""}
Customer's own brief:
"""
${brief || "(none)"}
"""`;

  const { text } = await callLLM({
    system,
    messages: [{ role: "user", content: user }],
    maxTokens: 6000,
    timeoutMs: 120000
  });

  const start = String(text || "").indexOf("{");
  const end = String(text || "").lastIndexOf("}");
  if (start < 0 || end <= start) return null;

  let raw;
  try {
    raw = JSON.parse(String(text).slice(start, end + 1));
  } catch (e) {
    return null;
  }

  const ai = sanitizeAiContent(raw);
  if (!ai) return null;

  const { content, themeKey } = buildContent(state, ai);
  return renderSite(content, themeKey, siteKey(state));
              }
                                                                       
