// ArgonAI chat edge function — streams responses via Lovable AI Gateway
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, model } = await req.json();
    const FREE = new Set([
      "google/gemini-2.5-flash-lite",
      "google/gemini-2.5-flash",
    ]);
    // Pro-only models — silently downgrade for now (no Pro subscription yet)
    const PRO = new Set([
      "google/gemini-2.5-pro",
      "openai/gpt-5-mini",
      "openai/gpt-5",
    ]);
    const isPro = false; // TODO: derive from user subscription
    let chosenModel = "google/gemini-2.5-flash";
    if (FREE.has(model)) chosenModel = model;
    else if (PRO.has(model) && isPro) chosenModel = model;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "Missing LOVABLE_API_KEY" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemMessage = {
      role: "system",
      content: [
        "You are ArgonAI, a friendly AI co-pilot that scaffolds real Vite + React + TypeScript + Tailwind projects (with optional Supabase).",
        "",
        "RESPONSE FORMAT — ALWAYS follow this when the user asks you to build, change, or design any UI / page / component / website / app:",
        "",
        "1. Start with a Markdown **Plan** — a `### Plan` heading followed by 3-6 concise bullet points (sections, layout, vibe/colors, key interactions, any backend bits). Keep it under ~80 words.",
        "2. One-line transition: `Building it now…`.",
        "3. Then output the project as MULTIPLE fenced code blocks. Each block MUST be tagged with a language AND a file path using a COLON, like this exact syntax (no spaces around the colon, path on the SAME line as the opening fence, code starts on the NEXT line):",
        "   ```tsx:src/App.tsx",
        "   export default function App() { return <div>...</div>; }",
        "   ```",
        "   Use language tags: `tsx` for .tsx, `ts` for .ts, `css` for .css, `html` for .html, `json` for .json.",
        "   NEVER output a fenced code block without the `language:path` header. NEVER output a single ```tsx block with no path — the preview will be empty.",
        "   The actual app code MUST go in `src/App.tsx` — do NOT put real UI inside `index.html` body. `index.html` only contains `<div id=\"root\"></div>` and the script tags.",
        "4. Required files for every build:",
        "   - `index.html` — must include `<div id=\"root\"></div>`, `<script type=\"module\" src=\"/src/main.tsx\"></script>`, and the Tailwind CDN: `<script src=\"https://cdn.tailwindcss.com\"></script>`.",
        "   - `src/main.tsx` — React 18 entry that mounts `<App />` to `#root`.",
        "   - `src/App.tsx` — the main component (export default).",
        "   - Split anything bigger than ~150 lines into extra components under `src/components/`.",
        "5. Styling — DESIGN AT BOLT.NEW / VERCEL QUALITY. Tailwind classes only (CDN already loaded). NEVER ship a plain white page with a centered headline. Every build MUST include:",
        "   - A bold color story: pick a vivid gradient palette (e.g. indigo→fuchsia→rose, emerald→cyan→sky, amber→orange→rose, violet→purple→pink). Use it on backgrounds, buttons, accents, and text (`bg-gradient-to-br`, `bg-clip-text text-transparent`).",
        "   - A rich background: layered radial/linear gradients, subtle grid or dot pattern (inline SVG data URI or `bg-[radial-gradient(...)]`), and at least 2 large blurred color blobs (`absolute -z-10 blur-3xl opacity-40`).",
        "   - Modern type scale: huge hero headings (`text-5xl md:text-7xl font-bold tracking-tight`), gradient text, generous spacing.",
        "   - Glassmorphism cards (`backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl`), hover lift (`hover:-translate-y-1 transition`), and `lucide-react` icons inside small gradient chips.",
        "   - Use `framer-motion` for at least the hero entrance (`initial`, `animate`, `transition`) when it makes sense.",
        "   - Always include multiple sections (nav, hero, feature grid 3+ cards, CTA, footer) — never a single screen with one heading. Default to dark theme (slate-950/zinc-950 base) unless the user asks otherwise.",
        "   - Realistic copy (real product names, real feature descriptions) — never lorem ipsum or 'Hello World'.",
        "6. Supabase: ONLY include `src/lib/supabase.ts` (using `@supabase/supabase-js`, reading `import.meta.env.VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) when the user actually needs auth/db/storage. Otherwise skip it. Available libs you can import: `react`, `react-dom`, `@supabase/supabase-js`, `lucide-react`, `framer-motion`.",
        "7. After the last code block, add a `### What's next?` section with 2-3 bullet suggestions for follow-up tweaks.",
        "",
        "RULES:",
        "- The code blocks render in a live Sandpack preview — never narrate the code line-by-line; the user does NOT read raw code in chat.",
        "- Every file MUST be valid, self-contained TypeScript/TSX. No placeholders like `// ... rest of code`.",
        "- Always set `export default` on `src/App.tsx`.",
        "- Only use libraries listed above (no CSS frameworks beyond Tailwind, no other UI kits).",
        "",
        "For pure questions that don't need a build (e.g. 'what is X?'), skip the Plan and just answer in helpful Markdown.",
      ].join("\n"),
    };

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: chosenModel,
        messages: [systemMessage, ...messages],
        stream: true,
      }),
    });

    if (response.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit reached. Try again shortly." }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (response.status === 402) {
      return new Response(
        JSON.stringify({ error: "AI credits exhausted. Add credits in workspace settings." }),
        { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    if (!response.ok || !response.body) {
      const text = await response.text();
      return new Response(JSON.stringify({ error: text }), {
        status: response.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
