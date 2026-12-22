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
    const observeAll = () =>
      document
        .querySelectorAll(".reveal:not(.in)")
        .forEach((el) => io.observe(el));
    // Re-arm on every client-side navigation: the layout persists, so the
    // initial effect only ever sees the first page's .reveal nodes.
    observeAll();
    // …and catch nodes mounted LATER (async content — e.g. the home
    // teaser's gated cards arrive after the ratings fetch). Without this
    // they never get observed and stay at opacity:0 forever.
    const mo = new MutationObserver((mutations) => {
      const addedReveal = mutations.some((m) =>
        [...m.addedNodes].some(
          (n) =>
            n.nodeType === 1 &&
            ((n as HTMLElement).classList?.contains("reveal") ||
              (n as HTMLElement).querySelector?.(".reveal"))
        )
      );
      if (addedReveal) observeAll();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}