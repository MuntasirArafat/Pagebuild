"use client";

import { Toaster as Sonner } from "sonner";

function Toaster(props) {
  return (
    <Sonner
      theme="dark"
      position="bottom-right"
      richColors
      toastOptions={{
        classNames: {
          toast:
            "border-zinc-800 bg-[#0D0D10] text-zinc-100 shadow-xl",
          description: "text-zinc-400",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
