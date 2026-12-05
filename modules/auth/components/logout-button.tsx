"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "../lib/auth-client";

const LogoutButton = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const logout = () => startTransition(async () => {
    setError("");
    try {
      const { error } = await authClient.signOut();
      if (error) {
        setError("Gagal keluar. Coba kembali.");
        return;
      }
      queryClient.clear();
      router.replace("/cms/login");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung. Coba kembali.");
    }
  });

  return (
    <div>
      <button type="button" onClick={logout} disabled={pending}
        className="border border-border px-4 py-2 text-sm disabled:opacity-60">
        {pending ? "Memproses…" : "Keluar"}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
};

export { LogoutButton };
