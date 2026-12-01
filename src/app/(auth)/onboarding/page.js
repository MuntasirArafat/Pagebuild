"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Camera, DollarSign, Loader2, MapPin, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const REFERENCE_SOURCES = [
  { id: "google", label: "Google" },
  { id: "chatgpt", label: "ChatGPT" },
  { id: "facebook", label: "Facebook" },
  { id: "x", label: "X / Twitter" },
  { id: "youtube", label: "YouTube" },
  { id: "friend", label: "Friend" },
  { id: "other", label: "Other" },
];

export default function OnboardingProfilePage() {
  const router = useRouter();
  const { data: session, update } = useSession();
  const fileInputRef = useRef(null);

  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [mrr, setMrr] = useState("");
  const [reference, setReference] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.user?.reference) setReference(data.user.reference);
        if (!data.profile) return;
        if (data.profile.avatarUrl) setAvatarUrl(data.profile.avatarUrl);
        if (data.profile.bio) setBio(data.profile.bio);
        if (data.profile.location) setLocation(data.profile.location);
        if (data.profile.mrr) setMrr(data.profile.mrr);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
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
        setError(data.error || "Avatar upload failed.");
        return;
      }
      setAvatarUrl(data.url);
    } catch {
      setError("Network error while uploading avatar.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || skipping || uploadingAvatar) return;
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatarUrl: avatarUrl.trim(),
          bio: bio.trim(),
          location: location.trim(),
          mrr: mrr.trim(),
          ...(reference ? { reference } : {}),
          onboardingStep: "social",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save profile.");
        setSaving(false);
        return;
      }

      await update({});
      router.push("/onboarding/social");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    if (saving || skipping || uploadingAvatar) return;
    setError("");
    setSkipping(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          onboardingStep: "social",
          ...(reference ? { reference } : {}),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Unable to skip right now.");
        setSkipping(false);
        return;
      }

      await update({});
      router.push("/onboarding/social");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSkipping(false);
    }
  };

  return (
    <div className="dark flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 py-12 text-zinc-100">
      <Card className="w-full max-w-[440px] rounded-xl border-zinc-800 bg-zinc-900/70 p-7 shadow-2xs">
        <div className="mb-6 text-center">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Step 1 of 3
          </p>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
            Complete your profile
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Personalize your Pagebuild portfolio before entering your dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Avatar Upload */}
          <div className="flex items-center gap-4 rounded-lg border border-zinc-800 bg-zinc-950/70 p-3">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-800 bg-zinc-900">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="Avatar preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-6 w-6 text-zinc-500" />
              )}
              {uploadingAvatar && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-zinc-200">
                Profile Avatar
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                PNG, JPG or WebP up to 5MB
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploadingAvatar}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white"
            >
              <Camera className="mr-1.5 h-3.5 w-3.5" />
              {avatarUrl ? "Change" : "Upload"}
            </Button>
          </div>

          {/* Bio */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bio" className="text-xs font-medium text-zinc-300">
              Bio
            </Label>
            <textarea
              id="bio"
              rows={3}
              placeholder={`Building products in public${
                session?.user?.username ? ` at @${session.user.username}` : ""
              }...`}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full resize-none rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-700 focus:outline-none focus:ring-1 focus:ring-zinc-700"
            />
          </div>

          {/* Location */}
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="location"
              className="text-xs font-medium text-zinc-300"
            >
              Location
            </Label>
            <div className="flex items-center rounded-md border border-zinc-800 bg-zinc-950 px-3 focus-within:ring-1 focus-within:ring-zinc-700">
              <MapPin className="mr-2 h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <Input
                id="location"
                type="text"
                placeholder="San Francisco, CA"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="h-9 border-0 bg-transparent px-0 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-0"
              />
            </div>
          </div>

          {/* Monthly MRR */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="mrr" className="text-xs font-medium text-zinc-300">
              Monthly MRR
            </Label>
            <div className="flex items-center rounded-md border border-zinc-800 bg-zinc-950 px-3 focus-within:ring-1 focus-within:ring-zinc-700">
              <DollarSign className="mr-2 h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <Input
                id="mrr"
                type="text"
                placeholder="e.g. 375 or 12400"
                value={mrr}
                onChange={(e) => setMrr(e.target.value)}
                className="h-9 border-0 bg-transparent px-0 text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-0"
              />
            </div>
          </div>

          {/* Where did you find us */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-zinc-300">
              Where did you find us?
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {REFERENCE_SOURCES.map((source) => {
                const active = reference === source.id;
                return (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() =>
                      setReference((prev) => (prev === source.id ? "" : source.id))
                    }
                    className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-white bg-white text-zinc-950"
                        : "border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    {source.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="mt-1 flex flex-col gap-2">
            <Button
              type="submit"
              disabled={saving || skipping || uploadingAvatar}
              className="h-9 w-full bg-white text-xs font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-40"
            >
              {saving ? "Saving..." : "Save & continue"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={saving || skipping || uploadingAvatar}
              onClick={handleSkip}
              className="h-8 w-full text-xs font-medium text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200"
            >
              {skipping ? "Skipping..." : "Skip for now"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
