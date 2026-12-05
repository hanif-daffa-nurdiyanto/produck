"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "../lib/auth-client";

const LoginForm = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, submit, pending] = useActionState(async (_previous: string, formData: FormData) => {
    try {
      const { error } = await authClient.signIn.email({
        email: String(formData.get("email") ?? "").trim().toLowerCase(),
        password: String(formData.get("password") ?? ""),
        rememberMe: false,
      });
      if (error) return "Login gagal. Periksa email dan password atau coba kembali nanti.";
      queryClient.clear();
      router.replace("/cms");
      router.refresh();
      return "";
    } catch {
      return "Tidak dapat terhubung. Silakan coba kembali.";
    }
  }, "");

  return (
    <form action={submit} className="mt-8 space-y-5" aria-busy={pending}>
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required maxLength={254}
          className="w-full border border-border bg-surface px-4 py-3" />
      </div>
      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={128}
          className="w-full border border-border bg-surface px-4 py-3" />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={pending}
        className="w-full bg-primary px-5 py-3 text-primary-foreground disabled:cursor-wait disabled:opacity-60">
        {pending ? "Memproses…" : "Masuk"}
      </button>
    </form>
  );
};

export { LoginForm };
