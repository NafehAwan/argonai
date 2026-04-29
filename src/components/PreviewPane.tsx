import { useMemo, useState } from "react";
import { X, Code2, Eye, Copy, Check } from "lucide-react";

interface Props {
  html: string;
  onClose: () => void;
}

export function PreviewPane({ html, onClose }: Props) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [copied, setCopied] = useState(false);

  const srcDoc = useMemo(() => html, [html]);

  const copy = async () => {
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border bg-white/90 shadow-helium backdrop-blur">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <div className="flex items-center gap-1 rounded-full bg-muted p-1 text-xs font-medium">
          <button
            onClick={() => setTab("preview")}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition ${
              tab === "preview" ? "bg-white shadow text-foreground" : "text-foreground/60"
            }`}
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
          <button
            onClick={() => setTab("code")}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 transition ${
              tab === "code" ? "bg-white shadow text-foreground" : "text-foreground/60"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" /> Code
          </button>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={copy}
            className="flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-foreground/70 hover:bg-muted"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full text-foreground/60 hover:bg-muted hover:text-foreground"
            aria-label="Close preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        {tab === "preview" ? (
          <iframe
            title="Live preview"
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            className="h-full w-full border-0 bg-white"
          />
        ) : (
          <pre className="m-0 h-full overflow-auto bg-[oklch(0.18_0.04_280)] p-4 text-xs leading-relaxed text-[oklch(0.96_0.02_280)]">
            <code>{html}</code>
          </pre>
        )}
      </div>
    </div>
  );
}

export function extractHtmlBlock(content: string): string | null {
  const match = content.match(/```html\s*([\s\S]*?)```/i);
  if (match) return match[1].trim();
  // fall back: full <!doctype html> or <html>
  const docMatch = content.match(/<!doctype html[\s\S]*<\/html>/i) ||
    content.match(/<html[\s\S]*<\/html>/i);
  return docMatch ? docMatch[0] : null;
}
