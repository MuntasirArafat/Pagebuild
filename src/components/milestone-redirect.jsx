"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function MilestoneRedirect({ targetPath }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(targetPath);
  }, [router, targetPath]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-zinc-400">
      Redirecting to portfolio...
    </div>
  );
}
