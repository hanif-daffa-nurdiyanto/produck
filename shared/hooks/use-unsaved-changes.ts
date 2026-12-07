"use client";

import { useEffect } from "react";

const useUnsavedChanges = (dirty: boolean) => useEffect(() => {
  if (!dirty) return;
  const beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
  const followLink = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const anchor = event.target instanceof Element && event.target.closest("a");
    if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download") || anchor.href === window.location.href) return;
    if (!window.confirm("Perubahan belum disimpan. Tinggalkan editor?")) { event.preventDefault(); event.stopPropagation(); }
  };
  window.addEventListener("beforeunload", beforeUnload);
  document.addEventListener("click", followLink, true);
  return () => {
    window.removeEventListener("beforeunload", beforeUnload);
    document.removeEventListener("click", followLink, true);
  };
}, [dirty]);

export { useUnsavedChanges };
