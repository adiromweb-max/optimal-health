// nurture-open: רישום פתיחות (k=open, ברירת מחדל) ולחיצות (k=click) למיילי הסדרה,
// כולל גרסת A/B של התמונה הממוזערת (v=a|b).
// מחזיר תמיד GIF שקוף 1x1; אם הפרמטרים תקינים - רושם אירוע ב-nurture_opens.
// פריסה: supabase functions deploy nurture-open --no-verify-jwt
// (חייב --no-verify-jwt כי תוכנות מייל טוענות את התמונה בלי שום כותרות.)

import { createClient } from "npm:@supabase/supabase-js@2";

const GIF = Uint8Array.from(
  atob("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"),
  (c) => c.charCodeAt(0),
);

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const u = url.searchParams.get("u") ?? "";
    const s = parseInt(url.searchParams.get("s") ?? "", 10);
    const kRaw = url.searchParams.get("k") ?? "open";
    const vRaw = (url.searchParams.get("v") ?? "").toLowerCase();
    const kind = kRaw === "click" ? "click" : "open";
    const variant = vRaw === "a" || vRaw === "b" ? vRaw : null;
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(u) && s >= 1 && s <= 50) {
      const db = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      );
      await db.from("nurture_opens").insert({
        user_id: u,
        step: s,
        kind,
        variant,
        ua: (req.headers.get("user-agent") ?? "").slice(0, 300),
      });
    }
  } catch (_e) {
    // תמיד מחזירים את הפיקסל, גם אם הרישום נכשל
  }
  return new Response(GIF, {
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, private",
      "Expires": "0",
      "Access-Control-Allow-Origin": "*",
    },
  });
});
