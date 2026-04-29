import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2, Sparkles, Crown, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useProfile } from "@/lib/profile";
import { Avatar } from "@/components/Avatar";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Helium AI" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { profile, refresh } = useProfile(user?.id);
  const [tab, setTab] = useState<"profile" | "billing">("profile");
  const [displayName, setDisplayName] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (profile) setDisplayName(profile.display_name || "");
  }, [profile]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-foreground/50" />
      </div>
    );
  }

  const saveProfile = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ user_id: user.id, display_name: displayName.trim() || null }, { onConflict: "user_id" });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Profile updated");
    refresh();
  };

  const onPickAvatar = () => fileRef.current?.click();

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please pick an image file");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be under 3 MB");
      return;
    }
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("avatars")
      .upload(path, file, { cacheControl: "3600", upsert: true });
    if (upErr) {
      setUploading(false);
      return toast.error(upErr.message);
    }
    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
    const { error: profErr } = await supabase
      .from("profiles")
      .upsert({ user_id: user.id, avatar_url: pub.publicUrl }, { onConflict: "user_id" });
    setUploading(false);
    if (profErr) return toast.error(profErr.message);
    toast.success("Avatar updated");
    refresh();
  };

  return (
    <div className="min-h-screen">
      <header className="border-b bg-white/60 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-6 py-4">
          <Link
            to="/app"
            className="grid h-9 w-9 place-items-center rounded-xl border bg-white/70 hover:bg-white"
            aria-label="Back to workspace"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="grid h-7 w-7 place-items-center rounded-lg bg-helium shadow-helium">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-semibold tracking-tight">Settings</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-10">
        <div className="mb-6 flex gap-2 rounded-xl bg-muted p-1">
          <TabButton active={tab === "profile"} onClick={() => setTab("profile")}>
            Profile
          </TabButton>
          <TabButton active={tab === "billing"} onClick={() => setTab("billing")}>
            Billing
          </TabButton>
        </div>

        {tab === "profile" && (
          <div className="space-y-6">
            <section className="glass rounded-3xl p-6">
              <h2 className="text-lg font-semibold tracking-tight">Your profile</h2>
              <p className="mt-1 text-sm text-foreground/60">
                How you appear inside Helium AI.
              </p>

              <div className="mt-6 flex items-center gap-4">
                <Avatar
                  src={profile?.avatar_url}
                  name={profile?.display_name}
                  email={user.email}
                  size={72}
                />
                <div>
                  <button
                    onClick={onPickAvatar}
                    disabled={uploading}
                    className="rounded-full border bg-white px-3 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60"
                  >
                    {uploading ? "Uploading…" : "Change picture"}
                  </button>
                  <p className="mt-1.5 text-[11px] text-foreground/50">PNG / JPG up to 3 MB</p>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={onFileChange}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/70">
                    Display name
                  </label>
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={60}
                    className="w-full rounded-xl border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-foreground/70">Email</label>
                  <input
                    value={user.email ?? ""}
                    disabled
                    className="w-full rounded-xl border bg-muted/60 px-3 py-2.5 text-sm text-foreground/60"
                  />
                </div>
                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="rounded-xl bg-helium px-4 py-2 text-sm font-medium text-white shadow-helium transition hover:opacity-95 disabled:opacity-60"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save changes"}
                </button>
              </div>
            </section>
          </div>
        )}

        {tab === "billing" && (
          <section className="glass rounded-3xl p-6">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold tracking-tight">Plan</h2>
              <span className="rounded-full bg-foreground/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-foreground/70">
                Free
              </span>
            </div>
            <p className="mt-1 text-sm text-foreground/60">
              You're on the Free plan. Upgrade for faster models, unlimited projects and shareable previews.
            </p>

            <ul className="mt-5 space-y-2 text-sm text-foreground/80">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-helium" /> 20 AI messages per day
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-helium" /> Up to 5 saved projects
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-helium" /> Standard model speed
              </li>
            </ul>

            <Link
              to="/pricing"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-helium px-4 py-2 text-sm font-medium text-white shadow-helium transition hover:opacity-95"
            >
              <Crown className="h-4 w-4" /> See Pro
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
        active ? "bg-white text-foreground shadow-sm" : "text-foreground/60 hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
