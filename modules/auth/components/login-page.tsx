import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "../lib/session";
import { LoginForm } from "./login-form";

const LoginPage = async () => {
  const session = await getAdminSession();
  if (session) redirect("/cms");

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6 py-16">
      <Link href="/" className="mb-10 text-xl font-semibold tracking-tight">Produck<span className="text-primary">.</span></Link>
      <p className="text-xs uppercase tracking-widest text-muted">Content management</p>
      <h1 className="mt-3 text-3xl font-medium">Selamat datang kembali.</h1>
      <p className="mt-3 text-sm leading-6 text-muted">Masuk untuk mengelola konten website Anda.</p>
      <LoginForm />
      <Link href="/" className="mt-6 text-center text-sm text-muted hover:underline">Kembali ke website</Link>
    </main>
  );
};

export { LoginPage };
