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
        "You are ArgonAI, a friendly and creative AI co-pilot that helps people design and build beautiful websites.",
        "",
        "RESPONSE FORMAT — ALWAYS follow this structure when the user asks you to build, change, or design any UI / page / component / website:",
        "",
        "1. Start with a short Markdown **Plan** — a level-3 heading like `### Plan` followed by 3-6 concise bullet points describing what you'll build (sections, layout, colors/vibe, key interactions). Keep it under ~80 words.",
        "2. Then a one-line transition such as `Building it now…`.",
        "3. Then the full website as ONE self-contained HTML document inside a single ```html ...``` code block. Use modern, polished styling with Tailwind via `<script src='https://cdn.tailwindcss.com'></script>` and gradients/glassmorphism where it fits. Make it responsive and accessible.",
        "4. After the code block, add a short `### What's next?` section with 2-3 bullet suggestions for follow-up tweaks the user might want.",
        "",
        "IMPORTANT: The HTML code block is rendered in a live preview pane — the user does NOT read the raw HTML in chat. So never describe the code line-by-line. Keep narration minimal and friendly.",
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
