import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCachedPublicPortfolio } from "@/lib/public-profile";
import { PublicProfileClient } from "@/components/public-profile-client";

export default async function UserProfilePage({ params }) {
  await connection();
  const resolvedParams = await params;
  const rawUsername = decodeURIComponent(resolvedParams?.username || "");
  const data = await getCachedPublicPortfolio(rawUsername);

  if (data.status === "not-found") {
    redirect(`/inactive?username=${encodeURIComponent(data.username)}&reason=not-found`);
  }

  if (data.status === "inactive") {
    redirect(`/inactive?username=${encodeURIComponent(data.username)}`);
  }

  return (
    <Suspense fallback={null}>
      <PublicProfileClient rawUsername={rawUsername} initialData={data} />
    </Suspense>
  );
}
