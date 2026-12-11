// Supabase Edge Function: erkennt Yu-Gi-Oh-Karten auf Fotos mit Claude.
// Nur freigeschaltete Bearbeiter dürfen sie aufrufen. Der API-Schlüssel liegt als
// Supabase-Secret ANTHROPIC_API_KEY auf dem Server und erreicht nie den Browser.
import Anthropic from "npm:@anthropic-ai/sdk@1.14.0";
import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["cards"],
  properties: {
    cards: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "set_code", "rarity", "quantity"],
        properties: {
          name: { type: "string", description: "Kartenname wie aufgedruckt (Englisch oder Deutsch)" },
          set_code: { type: "string", description: "Set-Code wie aufgedruckt, z. B. RA01-EN008 oder MP22-DE257; leer, wenn nicht lesbar" },
          rarity: { type: "string", description: "Erkennbare Rarität auf Englisch (Common, Rare, Super Rare, Ultra Rare, Secret Rare, Ultimate Rare, Starlight Rare, Quarter Century Secret Rare, Platinum Secret Rare, Collector's Rare, Prismatic Secret Rare, Ghost Rare) oder leer" },
          quantity: { type: "integer", description: "Wie oft genau diese Karte mit diesem Set-Code zu sehen ist" },
        },
      },
    },
  },
};

const PROMPT = `Auf den Fotos liegen Yu-Gi-Oh-Karten, oft ein ganzes Deck. Liste jede sichtbare Karte auf.
Lies den Kartennamen und den Set-Code (er steht rechts unter dem Kartenbild, Format wie RA01-EN008).
Gleiche Karten mit gleichem Set-Code fasst du mit quantity zusammen. Erfinde nichts: Was nicht lesbar ist, bleibt ein leerer String.
Schätze die Rarität aus Folie und Schriftfarbe, wenn sie erkennbar ist, sonst leer.
Zähle Karten, die auf mehreren Fotos zu sehen sind, nur dann doppelt, wenn es offensichtlich verschiedene Exemplare sind.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Nur POST" }, 405);

  // Wer ruft auf? Rolle über die eigene Datenbank-Funktion prüfen (mit dem Login der Person).
  const auth = req.headers.get("Authorization") ?? "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: auth } },
  });
  const { data: role } = await sb.rpc("my_role");
  if (role !== "owner" && role !== "editor") return json({ error: "Nur Bearbeiter dürfen Fotos erkennen lassen." }, 403);

  let images: { media_type: string; data: string }[];
  try {
    images = (await req.json()).images;
  } catch {
    return json({ error: "Ungültige Anfrage" }, 400);
  }
  if (!Array.isArray(images) || images.length === 0 || images.length > 8) return json({ error: "1 bis 8 Bilder pro Anfrage" }, 400);
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (images.some((i) => !allowed.includes(i.media_type) || typeof i.data !== "string" || i.data.length > 6_000_000)) {
    return json({ error: "Nur JPEG, PNG oder WebP bis ca. 4 MB" }, 400);
  }

  const client = new Anthropic(); // liest ANTHROPIC_API_KEY
  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      messages: [{
        role: "user",
        content: [
          ...images.map((i) => ({ type: "image" as const, source: { type: "base64" as const, media_type: i.media_type as "image/jpeg", data: i.data } })),
          { type: "text" as const, text: PROMPT },
        ],
      }],
    });
    if (response.stop_reason === "refusal") return json({ error: "Die Erkennung wurde abgelehnt." }, 422);
    if (response.stop_reason === "max_tokens") return json({ error: "Zu viele Karten auf einmal, bitte weniger Fotos pro Durchgang." }, 422);
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    const parsed = JSON.parse(text);
    return json({ cards: parsed.cards ?? [], usage: { input: response.usage.input_tokens, output: response.usage.output_tokens } });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return json({ error: "API-Schlüssel fehlt oder ist ungültig." }, 500);
    if (e instanceof Anthropic.RateLimitError) return json({ error: "Zu viele Anfragen, bitte kurz warten." }, 429);
    if (e instanceof Anthropic.APIError) return json({ error: "Fehler bei der Erkennung: " + e.message }, 502);
    return json({ error: "Antwort konnte nicht gelesen werden." }, 500);
  }
});
