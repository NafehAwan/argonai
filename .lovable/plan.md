## Problem

Two related preview errors:

1. **`Failed to get shell by ID "cmop..."`** — Sandpack is trying to use the Nodebox runtime (a WebContainer-like Node VM) instead of the static in-browser bundler. Even though we set `bundlerURL`, the `react-ts` + `customSetup` combo can still trigger Nodebox under some conditions (any non-cached dependency, an explicit `entry`, etc.).
2. **`LockManager.request: request() is not allowed in this context`** — `@supabase/supabase-js` calls `navigator.locks.request()` for auth token rotation. Browsers block this inside cross-origin sandboxed iframes (which Sandpack uses), so the moment generated code instantiates a Supabase client the preview throws.

## Fix

### 1. Force the static in-browser bundler (`src/components/ProjectPreview.tsx`)

- Keep `template="react-ts"` but pass options that disable Nodebox:
  - `bundlerURL: "https://sandpack-bundler.codesandbox.io"`
  - `startRoute: "/"`, `skipEval: false`
  - Remove anything that pushes Sandpack toward the node runtime (e.g. don't pass `customSetup.entry`, avoid `experimental_*` flags).
- Add `bundlerTimeoutSecs: 120` and `recompileMode: "delayed"` to reduce flaky shell init.

### 2. Make the Supabase stub safe for sandboxed iframes

Update `SUPABASE_STUB` so the generated client never calls Web Locks:

```ts
export const supabase = createClient(URL, KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
    lock: async (_name, _acquireTimeout, fn) => fn(), // no-op lock
  },
});
```

This eliminates the `LockManager` rejection and lets the preview boot even when the AI scaffolds a Supabase-backed app.

### 3. System-prompt nudge (`supabase/functions/chat/index.ts`)

Add one line: when the model writes its own `src/lib/supabase.ts`, it must use the same lock-free auth options shown above. Prevents the same crash when the model inlines its own client.

### 4. Quieter dev console

Filter the harmless `Unknown message type: RESET_BLANK_CHECK` warning that Sandpack posts back to our outer window — listen for it and ignore, so it stops cluttering logs.

## Files to change

- `src/components/ProjectPreview.tsx` — provider options + Supabase stub + message filter
- `supabase/functions/chat/index.ts` — one-line prompt addition

No schema, deps, or routing changes needed.