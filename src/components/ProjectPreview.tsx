import { Sandpack } from "@codesandbox/sandpack-react";
import { X } from "lucide-react";
import { useMemo } from "react";

interface Props {
  files: Record<string, string>;
  onClose: () => void;
}

const SUPABASE_STUB = `import { createClient } from "@supabase/supabase-js";

// Replace with your project values, or wire up env vars in .env
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "https://YOUR-PROJECT.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "YOUR-ANON-KEY";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
`;

const DEFAULT_INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Argon Preview</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`;

const DEFAULT_MAIN = `import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;

const DEFAULT_APP = `export default function App() {
  return (
    <div className="min-h-screen grid place-items-center bg-slate-50">
      <p className="text-slate-500">Empty project</p>
    </div>
  );
}
`;

export function ProjectPreview({ files, onClose }: Props) {
  const sandpackFiles = useMemo(() => {
    const out: Record<string, string> = { ...files };

    // Ensure required Vite + React entry files exist
    if (!out["index.html"] && !out["/index.html"]) out["index.html"] = DEFAULT_INDEX_HTML;
    if (!out["src/main.tsx"] && !out["/src/main.tsx"]) out["src/main.tsx"] = DEFAULT_MAIN;
    if (
      !out["src/App.tsx"] &&
      !out["/src/App.tsx"] &&
      !out["src/App.jsx"] &&
      !out["/src/App.jsx"]
    ) {
      out["src/App.tsx"] = DEFAULT_APP;
    }

    // Ensure Tailwind CDN is in the html
    const htmlKey = out["index.html"] ? "index.html" : "/index.html";
    if (out[htmlKey] && !out[htmlKey].includes("tailwindcss.com") && !out[htmlKey].includes("/src/index.css")) {
      out[htmlKey] = out[htmlKey].replace(
        "</head>",
        `  <script src="https://cdn.tailwindcss.com"></script>\n  </head>`,
      );
    }

    // Always provide supabase stub if the project imports it but didn't ship one
    const usesSupabase = Object.values(out).some((c) =>
      /from\s+["']\.?\/?(?:\.\.\/)*lib\/supabase["']|from\s+["']@\/lib\/supabase["']/.test(c),
    );
    if (usesSupabase && !out["src/lib/supabase.ts"] && !out["/src/lib/supabase.ts"]) {
      out["src/lib/supabase.ts"] = SUPABASE_STUB;
    }

    // Normalize keys to leading slash for Sandpack
    const normalized: Record<string, string> = {};
    for (const [k, v] of Object.entries(out)) {
      normalized[k.startsWith("/") ? k : `/${k}`] = v;
    }
    return normalized;
  }, [files]);

  const dependencies = useMemo(() => {
    const deps: Record<string, string> = {
      react: "^18.3.1",
      "react-dom": "^18.3.1",
    };
    const allCode = Object.values(sandpackFiles).join("\n");
    if (/@supabase\/supabase-js|from\s+["'].*lib\/supabase/.test(allCode)) {
      deps["@supabase/supabase-js"] = "^2.45.0";
    }
    if (/from\s+["']lucide-react["']/.test(allCode)) {
      deps["lucide-react"] = "^0.462.0";
    }
    if (/from\s+["']framer-motion["']/.test(allCode)) {
      deps["framer-motion"] = "^11.11.0";
    }
    return deps;
  }, [sandpackFiles]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950 shadow-helium">
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/80 px-3 py-2">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="ml-2 text-[11px] font-medium text-slate-400">
            Vite · React · TypeScript · {Object.keys(sandpackFiles).length} files
          </span>
        </div>
        <button
          onClick={onClose}
          className="grid h-8 w-8 place-items-center rounded-full text-slate-400 hover:bg-white/5 hover:text-white"
          aria-label="Close preview"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        <Sandpack
          template="react-ts"
          theme="dark"
          files={sandpackFiles}
          customSetup={{ dependencies }}
          options={{
            showNavigator: true,
            showTabs: true,
            showLineNumbers: true,
            showInlineErrors: true,
            wrapContent: true,
            editorHeight: "100%",
            editorWidthPercentage: 45,
            classes: {
              "sp-wrapper": "!h-full !rounded-none !border-0",
              "sp-layout": "!h-full !rounded-none !border-0",
            },
          }}
        />
      </div>
    </div>
  );
}

/**
 * Parse fenced ``` blocks tagged with a language + filename, e.g.:
 *   ```tsx:src/App.tsx
 *   ...code...
 *   ```
 * Also supports ```ts:src/foo.ts, ```css:src/index.css, ```html:index.html, ```json:package.json
 */
export function extractProjectFiles(content: string): Record<string, string> {
  const files: Record<string, string> = {};
  // language:path then code
  const re = /```([a-zA-Z]+):([^\s`\n]+)\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) {
    const path = m[2].trim();
    const code = m[3].replace(/\s+$/, "");
    if (path) files[path] = code;
  }
  return files;
}

/** True if the assistant output contains at least one parseable project file. */
export function hasProjectFiles(content: string): boolean {
  return /```[a-zA-Z]+:[^\s`\n]+\n/.test(content);
}
