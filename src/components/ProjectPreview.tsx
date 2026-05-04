import {
  SandpackProvider,
  SandpackLayout,
  SandpackCodeEditor,
  SandpackPreview,
  SandpackFileExplorer,
  useSandpack,
} from "@codesandbox/sandpack-react";
import { X, Eye, Code2, FolderTree, RefreshCw, ExternalLink, Copy, Check } from "lucide-react";
import { useMemo, useState } from "react";

interface Props {
  files: Record<string, string>;
  onClose: () => void;
}

const SUPABASE_STUB = `import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? "https://YOUR-PROJECT.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? "YOUR-ANON-KEY";

// Sandboxed iframes (like the preview) block navigator.locks, which the default
// Supabase auth client uses for token rotation. Provide a no-op lock + disable
// session persistence so the client works inside the preview.
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
    lock: async (_name, _acquireTimeout, fn) => fn(),
  },
});
`;

const DEFAULT_INDEX_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Argon Preview</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-slate-50">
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
      <p className="text-slate-500">Empty project — ask Argon to build something!</p>
    </div>
  );
}
`;

function PreviewToolbar({
  view,
  setView,
  onClose,
  fileCount,
}: {
  view: "preview" | "code" | "split";
  setView: (v: "preview" | "code" | "split") => void;
  onClose: () => void;
  fileCount: number;
}) {
  const { sandpack } = useSandpack();
  const [copied, setCopied] = useState(false);

  const refresh = () => {
    // Re-mount the preview iframe
    sandpack.runSandpack();
  };

  const openInNewTab = () => {
    const html = sandpack.files["/index.html"]?.code ?? DEFAULT_INDEX_HTML;
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  };

  const copyAll = async () => {
    const all = Object.entries(sandpack.files)
      .map(([p, f]: any) => `// ${p}\n${f.code}`)
      .join("\n\n");
    await navigator.clipboard.writeText(all);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-slate-900/90 px-3 py-2">
      <div className="flex items-center gap-2">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="ml-2 hidden text-[11px] font-medium text-slate-400 sm:inline">
          Vite · React · TS · {fileCount} file{fileCount === 1 ? "" : "s"}
        </span>
      </div>

      <div className="flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/60 p-0.5 text-[11px] font-medium">
        <button
          onClick={() => setView("preview")}
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
            view === "preview"
              ? "bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Eye className="h-3 w-3" /> Preview
        </button>
        <button
          onClick={() => setView("split")}
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
            view === "split"
              ? "bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <FolderTree className="h-3 w-3" /> Split
        </button>
        <button
          onClick={() => setView("code")}
          className={`flex items-center gap-1 rounded-full px-2.5 py-1 transition ${
            view === "code"
              ? "bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white shadow"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Code2 className="h-3 w-3" /> Code
        </button>
      </div>

      <div className="flex items-center gap-0.5">
        <button
          onClick={refresh}
          title="Reload preview"
          className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={copyAll}
          title="Copy all files"
          className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
        <button
          onClick={openInNewTab}
          title="Open HTML in new tab"
          className="grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onClose}
          title="Close preview"
          className="ml-1 grid h-7 w-7 place-items-center rounded-md text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function ProjectPreview({ files, onClose }: Props) {
  const [view, setView] = useState<"preview" | "code" | "split">("preview");

  const sandpackFiles = useMemo(() => {
    const out: Record<string, string> = { ...files };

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

    const appPath = out["src/App.tsx"]
      ? "./src/App"
      : out["/src/App.tsx"]
        ? "./src/App"
        : out["src/App.jsx"]
          ? "./src/App.jsx"
          : out["/src/App.jsx"]
            ? "./src/App.jsx"
            : null;
    if (appPath && !out["App.tsx"] && !out["/App.tsx"]) {
      out["App.tsx"] = `export { default } from "${appPath}";\n`;
    }
    if ((out["src/main.tsx"] || out["/src/main.tsx"]) && !out["index.tsx"] && !out["/index.tsx"]) {
      out["index.tsx"] = `import "./src/main";\n`;
    }

    const htmlKey = out["index.html"] ? "index.html" : "/index.html";
    if (out[htmlKey] && !out[htmlKey].includes("tailwindcss.com") && !out[htmlKey].includes("/src/index.css")) {
      out[htmlKey] = out[htmlKey].replace(
        "</head>",
        `  <script src="https://cdn.tailwindcss.com"></script>\n  </head>`,
      );
    }

    const usesSupabase = Object.values(out).some((c) =>
      /from\s+["']\.?\/?(?:\.\.\/)*lib\/supabase["']|from\s+["']@\/lib\/supabase["']/.test(c),
    );
    if (usesSupabase && !out["src/lib/supabase.ts"] && !out["/src/lib/supabase.ts"]) {
      out["src/lib/supabase.ts"] = SUPABASE_STUB;
    }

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

    // Curated registry of well-known packages we allow auto-injecting.
    // Maps the package name (or matching prefix) to a known-good version.
    const KNOWN: Record<string, string> = {
      "@supabase/supabase-js": "^2.45.0",
      "lucide-react": "^0.462.0",
      "framer-motion": "^11.11.0",
      "motion": "^11.11.0",
      "clsx": "^2.1.1",
      "classnames": "^2.5.1",
      "tailwind-merge": "^2.5.4",
      "class-variance-authority": "^0.7.1",
      "zustand": "^5.0.0",
      "jotai": "^2.10.0",
      "zod": "^3.23.8",
      "react-hook-form": "^7.53.0",
      "@hookform/resolvers": "^3.9.0",
      "react-router-dom": "^6.27.0",
      "@tanstack/react-query": "^5.59.0",
      "@tanstack/react-router": "^1.78.0",
      "date-fns": "^4.1.0",
      "dayjs": "^1.11.13",
      "axios": "^1.7.7",
      "uuid": "^10.0.0",
      "nanoid": "^5.0.7",
      "recharts": "^2.13.0",
      "chart.js": "^4.4.5",
      "react-chartjs-2": "^5.2.0",
      "three": "^0.169.0",
      "@react-three/fiber": "^8.17.10",
      "@react-three/drei": "^9.114.0",
      "gsap": "^3.12.5",
      "lottie-react": "^2.4.0",
      "react-icons": "^5.3.0",
      "@heroicons/react": "^2.1.5",
      "react-hot-toast": "^2.4.1",
      "sonner": "^1.5.0",
      "react-markdown": "^9.0.1",
      "remark-gfm": "^4.0.0",
      "embla-carousel-react": "^8.3.0",
      "swiper": "^11.1.14",
      "react-spring": "^9.7.4",
      "@formkit/auto-animate": "^0.8.2",
    };

    // Built-ins / aliases we should never try to add as deps.
    const SKIP = new Set([
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react-dom/client",
    ]);

    const allCode = Object.values(sandpackFiles).join("\n");

    // Extract every bare-module specifier from import / require / dynamic import.
    const importRe =
      /(?:import\s+(?:[^"']+?\s+from\s+)?|export\s+[^"']+?\s+from\s+|require\s*\(\s*|import\s*\(\s*)["']([^"']+)["']/g;
    const found = new Set<string>();
    let m: RegExpExecArray | null;
    while ((m = importRe.exec(allCode)) !== null) {
      const spec = m[1];
      if (!spec || spec.startsWith(".") || spec.startsWith("/")) continue;
      // Resolve the package name (handle scoped packages and subpaths).
      const parts = spec.split("/");
      const name = spec.startsWith("@")
        ? parts.slice(0, 2).join("/")
        : parts[0];
      if (!SKIP.has(name) && !SKIP.has(spec)) found.add(name);
    }

    for (const name of found) {
      if (deps[name]) continue;
      if (KNOWN[name]) deps[name] = KNOWN[name];
      else deps[name] = "latest"; // best-effort for anything unrecognized
    }

    return deps;
  }, [sandpackFiles]);

  const fileCount = Object.keys(sandpackFiles).length;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950 shadow-helium">
      <SandpackProvider
        template="react-ts"
        theme="dark"
        files={sandpackFiles}
        customSetup={{ dependencies }}
        options={{
          recompileMode: "delayed",
          recompileDelay: 300,
          bundlerURL: "https://sandpack-bundler.codesandbox.io",
          bundlerTimeoutSecs: 120,
          startRoute: "/",
          skipEval: false,
        }}
      >
        <PreviewToolbar view={view} setView={setView} onClose={onClose} fileCount={fileCount} />
        <div className="flex-1 overflow-hidden">
          <SandpackLayout
            style={{
              border: "none",
              borderRadius: 0,
              height: "100%",
              background: "transparent",
            }}
          >
            {view !== "preview" && (
              <SandpackFileExplorer style={{ height: "100%", minWidth: 160, maxWidth: 200 }} />
            )}
            {view !== "preview" && (
              <SandpackCodeEditor
                style={{ height: "100%", flex: view === "code" ? 1 : 0.9 }}
                showLineNumbers
                showInlineErrors
                wrapContent
              />
            )}
            {view !== "code" && (
              <SandpackPreview
                style={{ height: "100%", flex: view === "preview" ? 1 : 0.9 }}
                showNavigator
                showOpenInCodeSandbox={false}
                showRefreshButton={false}
              />
            )}
          </SandpackLayout>
        </div>
      </SandpackProvider>
    </div>
  );
}

/**
 * Robust parser. Accepts:
 *   ```tsx:src/App.tsx
 *   ```tsx src/App.tsx
 *   ```tsx path=src/App.tsx
 *   ```tsx file=src/App.tsx
 *   ```src/App.tsx          (just a path as the info string)
 *   // src/App.tsx          (path comment as first line of a generic ```tsx block)
 *   <file path="src/App.tsx">...</file>
 */
export function extractProjectFiles(content: string): Record<string, string> {
  const files: Record<string, string> = {};
  const fileTagRe = /<file\s+(?:path|name)=["']([^"']+)["']\s*>\s*([\s\S]*?)\s*<\/file>/gi;
  let tagMatch: RegExpExecArray | null;
  while ((tagMatch = fileTagRe.exec(content)) !== null) {
    files[tagMatch[1].replace(/^\/+/, "").trim()] = tagMatch[2].trim();
  }

  // Match any fenced block; capture the info string and body.
  const re = /```([^\n`]*)\r?\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null) {
    const info = (m[1] || "").trim();
    let code = m[2].replace(/\s+$/, "");
    let path: string | null = null;

    // language:path
    let mm = info.match(/^[a-zA-Z]+\s*[:=]\s*(.+)$/);
    if (mm) path = mm[1].trim();
    // language path (space)
    if (!path) {
      mm = info.match(/^[a-zA-Z]+\s+(?:path=|file=)?(.+\.[a-zA-Z0-9]+)$/);
      if (mm) path = mm[1].trim();
    }
    // bare path as info string (e.g. ```src/App.tsx)
    if (!path && /\.[a-zA-Z0-9]+$/.test(info) && !info.includes(" ")) {
      path = info;
    }
    // first line is a path comment: // path/to/file.tsx
    if (!path) {
      const firstLine = code.split("\n", 1)[0].trim();
      const lc = firstLine.match(/^(?:\/\/|#|<!--)\s*([\w./\-]+\.[a-zA-Z0-9]+)\s*(?:-->)?$/);
      if (lc) {
        path = lc[1];
        code = code.split("\n").slice(1).join("\n");
      }
    }

    if (path) {
      // strip leading slash for consistency
      path = path.replace(/^\/+/, "");
      files[path] = code;
    }
  }
  return files;
}

export function hasProjectFiles(content: string): boolean {
  return Object.keys(extractProjectFiles(content)).length > 0;
}
