import { SiteText } from "@/shared/site/site-text";
import { getSiteSettings } from "@/modules/settings/server/site-settings";
import { redirect } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { getCmsSession } from "../lib/session";
import { LoginForm } from "./login-form";

const LoginPage = async () => {
  const session = await getCmsSession();
  const settings = await getSiteSettings();
  if (session) redirect("/cms");

  return (
    <main className="flex min-h-svh items-center justify-center p-5">
      <div className="cms-panel flex w-full max-w-sm flex-col gap-6 py-6">
        <div className="grid gap-1.5 px-6">
          <div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-secondary"><LockKeyhole size={21} /></div>
          <h1 className="text-2xl leading-none font-semibold">{settings.name}<SiteText text={" CMS"} /></h1>
          <p className="text-sm text-muted"><SiteText text={"Masuk untuk mengelola konten situs."} /></p>
        </div>
        <div className="px-6"><LoginForm /></div>
      </div>
    </main>
  );
};

export { LoginPage };
