"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function RevealScript() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        }),
      { threshold: 0.15 }
    );
    // Re-arm on every client-side navigation: the layout persists, so the
    // initial effect only ever sees the first page's .reveal nodes.
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}