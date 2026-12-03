"use client";

import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BadgeCheck,
  Check,
  CreditCard,
  Loader2,
  LogOut,
  Pencil,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { validateUsername } from "@/lib/username";

export default function ProfileSettingsPage() {
  const { update } = useSession();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [originalUsername, setOriginalUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState("idle");
  const [usernameMessage, setUsernameMessage] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [mrr, setMrr] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");
  const [hasPagePassword, setHasPagePassword] = useState(false);
  const [pagePasswordInput, setPagePasswordInput] = useState("");

  const [prefs, setPrefs] = useState({
    showMrr: true,
    showGithub: true,
    allowIndexing: true,
    weeklyDigest: false,
  });
  const [saved, setSaved] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.user) return;
        setName(data.profile?.displayName || data.user.name || "");
        setUsername(data.user.username || "");
        setOriginalUsername(data.user.username || "");
        setEmail(data.user.email || "");
        setAvatarUrl(data.profile?.avatarUrl || data.user.image || "");
        setLocation(data.profile?.location || "");
        setMrr(data.profile?.mrr || "");
        setBio(data.profile?.bio || "");
        setHasPagePassword(Boolean(data.profile?.hasPagePassword));
        if (data.profile?.preferences) {
          setPrefs({
            showMrr: data.profile.preferences.showMrr ?? true,
            showGithub: data.profile.preferences.showGithub ?? true,
            allowIndexing: data.profile.preferences.allowIndexing ?? true,
            weeklyDigest: data.profile.preferences.weeklyDigest ?? false,
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoadingProfile(false));
  }, []);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMessage("");
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "avatars");
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        const msg = data.error || "Avatar upload failed.";
        setStatusMessage(msg);
        toast.error(msg);
        setUploadingAvatar(false);
        return;
      }
      setAvatarUrl(data.url);
      await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: data.url }),
      });
      await update();
      toast.success("Avatar updated.");
    } catch {
      const msg = "Network error during avatar upload.";
      setStatusMessage(msg);
      toast.error(msg);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleUsernameChange = (nextVal) => {
    setUsername(nextVal);
    const trimmed = nextVal.trim();
    if (!trimmed || trimmed === originalUsername) {
      setUsernameStatus("idle");
      setUsernameMessage("");
      return;
    }
    const check = validateUsername(trimmed);
    if (!check.valid) {
      setUsernameStatus("unavailable");
      setUsernameMessage(check.error);
      return;
    }
    setUsernameStatus("checking");
    setUsernameMessage("Checking availability...");
  };

  useEffect(() => {
    const trimmed = username.trim();
    if (!trimmed || trimmed === originalUsername) return;
    const check = validateUsername(trimmed);
    if (!check.valid) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/claim?username=${encodeURIComponent(check.username)}`
        );
        const data = await res.json();
        if (cancelled) return;
        if (data.available) {
          setUsernameStatus("available");
          setUsernameMessage(`pagebuild.me/${check.username} is available!`);
        } else {
          setUsernameStatus("unavailable");
          setUsernameMessage(data.reason || "Username is not available.");
        }
      } catch {
        if (!cancelled) {
          setUsernameStatus("unavailable");
          setUsernameMessage("Could not verify availability.");
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [username, originalUsername]);

  const handleSave = async (e) => {
    e.preventDefault();
    setStatusMessage("");

    const trimmedUsername = username.trim();
    if (trimmedUsername !== originalUsername) {
      const check = validateUsername(trimmedUsername);
      if (!check.valid) {
        setStatusMessage(check.error);
        toast.error(check.error);
        return;
      }
      if (usernameStatus === "unavailable") {
        toast.error(usernameMessage || "Username is not available.");
        return;
      }
    }

    localStorage.setItem(
      "indiedevs_profile_settings",
      JSON.stringify({
        name,
        username: trimmedUsername,
        email,
        location,
        mrr,
        bio,
        prefs,
      })
    );
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: trimmedUsername,
          displayName: name,
          location,
          mrr,
          bio,
          avatarUrl,
          preferences: prefs,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const msg = errData.error || "Failed to save settings.";
        setStatusMessage(msg);
        toast.error(msg);
        return;
      }
      const savedData = await res.json().catch(() => ({}));
      const nextUsername = savedData?.username || trimmedUsername;
      setOriginalUsername(nextUsername);
      setUsername(nextUsername);
      setUsernameStatus("idle");
      setUsernameMessage("");
      await update();
      toast.success("Settings saved.");
    } catch {
      const msg = "Network error while saving settings.";
      setStatusMessage(msg);
      toast.error(msg);
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const handleConfirmDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      const res = await fetch("/api/profile", { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || "Failed to delete account.");
        setDeletingAccount(false);
        return;
      }
      toast.success("Account deleted.");
      await signOut({ callbackUrl: "/" });
    } catch {
      toast.error("Network error while deleting account.");
      setDeletingAccount(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-zinc-100">
            Profile Settings
          </h1>
          <p className="text-sm text-zinc-400">
            Manage your public identity
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="gap-1.5 border-zinc-800 bg-zinc-900 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </Button>
      </div>

      {statusMessage && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {statusMessage}
        </div>
      )}

      {/* Plan & Avatar Banner */}
      <Card className="flex flex-col justify-between gap-4 rounded-xl border-zinc-800 bg-zinc-900/70 p-4 shadow-2xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <label className="group relative flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-zinc-800 via-zinc-700 to-zinc-900 text-sm font-bold text-white ring-1 ring-zinc-700">
            <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-lg">
              {avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={avatarUrl}
                  alt={name}
                  className="h-full w-full object-cover"
                />
              ) : (
                name.slice(0, 2).toUpperCase()
              )}
            </span>
            <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/60 opacity-0 transition group-hover:opacity-100">
              {uploadingAvatar ? (
                <Loader2 className="h-4 w-4 animate-spin text-white" />
              ) : (
                <Pencil className="h-4 w-4 text-white" />
              )}
            </span>
            <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-200 shadow-sm transition group-hover:border-zinc-500 group-hover:bg-zinc-800 group-hover:text-white">
              {uploadingAvatar ? (
                <Loader2 className="h-2.5 w-2.5 animate-spin" />
              ) : (
                <Pencil className="h-2.5 w-2.5" />
              )}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </label>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-zinc-100">{name}</span>
              <BadgeCheck className="h-4 w-4 fill-amber-400 text-zinc-950" />
            </div>
            <span className="text-xs text-zinc-400">
              pagebuild.me/{username || "emanuele"} 
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge className="w-fit border border-emerald-500/30 bg-emerald-500/15 text-xs font-semibold text-emerald-400">
            Open Source
          </Badge>
        </div>
      </Card>

      {/* General Profile Form */}
      <Card className="rounded-xl border-zinc-800 bg-zinc-900/70 p-5 shadow-2xs">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <h2 className="text-sm font-semibold text-zinc-100">
            Public Profile Details
          </h2>

          {loadingProfile ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    "flex flex-col gap-2",
                    idx === 4 && "sm:col-span-2"
                  )}
                >
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-9 w-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="prof-name">Display Name</Label>
              <Input
                id="prof-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="prof-username">Username</Label>
              <Input
                id="prof-username"
                value={username}
                onChange={(e) => handleUsernameChange(e.target.value)}
                placeholder="your_name.dev"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
              {usernameStatus !== "idle" ? (
                <span
                  className={cn(
                    "text-[11px]",
                    usernameStatus === "available"
                      ? "text-emerald-400"
                      : usernameStatus === "unavailable"
                        ? "text-rose-400"
                        : "text-zinc-400"
                  )}
                >
                  {usernameMessage}
                </span>
              ) : (
                <span className="text-[11px] text-zinc-500">
                  Lowercase letters, numbers, _ and . only (no uppercase or other symbols).
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="prof-email">Account Email</Label>
              <Input
                id="prof-email"
                type="email"
                value={email}
                disabled
                className="opacity-70"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="prof-location">Location</Label>
              <Input
                id="prof-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="prof-mrr">Monthly Revenue Badge</Label>
              <Input
                id="prof-mrr"
                value={mrr}
                onChange={(e) => setMrr(e.target.value)}
                placeholder="e.g. 375 or 12400"
              />
            </div>
          </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prof-bio">Bio</Label>
            <textarea
              id="prof-bio"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 focus:border-[#8CFF2F] focus:outline-none"
            />
          </div>

          <div className="flex justify-end pt-1">
            <Button
              type="submit"
              className="gap-1.5 bg-[#8CFF2F] font-semibold text-zinc-950 hover:bg-[#7CE822]"
            >
              {saved ? (
                <>
                  <Check className="h-4 w-4" />
                  Saved
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {/* Preferences */}
      <Card className="divide-y divide-zinc-800/80 rounded-xl border-zinc-800 bg-zinc-900/70 shadow-2xs">
        {[
          {
            key: "showMrr",
            title: "Show MRR Badge",
            desc: "Display your monthly revenue badge on your public profile.",
          },
          {
            key: "showGithub",
            title: "Show GitHub Block",
            desc: "Display your GitHub activity and repositories on your public profile.",
          },
          {
            key: "allowIndexing",
            title: "Search Engine Indexing",
            desc: "Allow search engines to index your public Pagebuild page.",
          },
          {
            key: "weeklyDigest",
            title: "Weekly Analytics Digest",
            desc: "Receive a weekly email summary of visits and top referrers.",
          },
        ].map((item) => {
          const enabled = prefs[item.key];
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 px-4 py-3.5"
            >
              <div>
                <div className="text-sm font-medium text-zinc-100">
                  {item.title}
                </div>
                <div className="text-xs text-zinc-400">{item.desc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => {
                  const nextPrefs = { ...prefs, [item.key]: !enabled };
                  setPrefs(nextPrefs);
                  fetch("/api/profile", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ preferences: nextPrefs }),
                  })
                    .then((res) => {
                      if (res.ok) {
                        toast.success("Preference updated.");
                      } else {
                        toast.error("Failed to update preference.");
                      }
                    })
                    .catch(() => {
                      toast.error("Network error updating preference.");
                    });
                }}
                className={cn(
                  "flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  enabled ? "bg-[#8CFF2F]" : "bg-zinc-700"
                )}
              >
                <span
                  className={cn(
                    "h-4 w-4 rounded-full transition-transform",
                    enabled ? "translate-x-4 bg-zinc-950" : "bg-white"
                  )}
                />
              </button>
            </div>
          );
        })}

          <div className="flex flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-zinc-100">
                <span>Portfolio Password Protection</span>
                {hasPagePassword && (
                  <Badge variant="secondary" className="text-[10px]">
                    Active
                  </Badge>
                )}
              </div>
              <div className="text-xs text-zinc-400">
                Require visitors to enter a password before viewing your public portfolio.
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Input
                type="password"
                placeholder={hasPagePassword ? "New password..." : "Set password..."}
                value={pagePasswordInput}
                onChange={(e) => setPagePasswordInput(e.target.value)}
                className="h-8 w-40 text-xs"
              />
              <Button
                type="button"
                size="sm"
                onClick={async () => {
                  if (!pagePasswordInput.trim()) return;
                  const res = await fetch("/api/profile", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ pagePassword: pagePasswordInput.trim() }),
                  });
                  if (res.ok) {
                    setHasPagePassword(true);
                    setPagePasswordInput("");
                    toast.success("Portfolio password enabled.");
                  } else {
                    toast.error("Failed to update portfolio password.");
                  }
                }}
                className="h-8 bg-[#8CFF2F] px-3 text-xs font-semibold text-zinc-950 hover:bg-[#7CE822]"
              >
                Save
              </Button>
              {hasPagePassword && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const res = await fetch("/api/profile", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ pagePassword: "" }),
                    });
                    if (res.ok) {
                      setHasPagePassword(false);
                      toast.success("Portfolio password removed.");
                    }
                  }}
                  className="h-8 text-xs text-zinc-300"
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
      </Card>

      {/* Danger Zone */}
      <Card className="flex flex-col justify-between gap-3 rounded-xl border-red-500/30 bg-zinc-900/70 p-4 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <h3 className="text-sm font-semibold text-red-400">Danger Zone</h3>
          <p className="text-xs text-zinc-400">
            Permanently delete your Pagebuild account and all associated data.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => setDeleteAccountOpen(true)}
          className="shrink-0 gap-1.5 border-red-500/50 bg-red-500/10 text-xs text-red-400 hover:bg-red-500/20 hover:text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete Account
        </Button>
      </Card>

      <ConfirmDeleteDialog
        open={deleteAccountOpen}
        onOpenChange={setDeleteAccountOpen}
        title="Delete account?"
        description="This will permanently delete your Pagebuild account and all associated projects, CV entries, and settings. This action cannot be undone."
        confirmLabel="Delete Account"
        loading={deletingAccount}
        onConfirm={handleConfirmDeleteAccount}
      />
    </div>
  );
}
