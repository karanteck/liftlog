"use client";

import { useState, useEffect } from "react";

/**
 * Tracks the on-screen keyboard. `inset` is how far the bottom of the visible
 * area sits above the bottom of the page: iOS draws the keyboard over the page
 * rather than shrinking it, so `fixed; bottom: 0` ends up behind the keyboard.
 */
export function useKeyboard() {
  const [keyboard, setKeyboard] = useState({ open: false, inset: 0 });

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const update = () => {
      const open = vv.height < window.innerHeight * 0.75;
      const inset = open
        ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop))
        : 0;
      setKeyboard((prev) =>
        prev.open === open && prev.inset === inset ? prev : { open, inset }
      );
    };

    // Measure on mount too: a new timer can appear while the keyboard is open
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, []);

  return keyboard;
}

export function useKeyboardOpen() {
  return useKeyboard().open;
}
