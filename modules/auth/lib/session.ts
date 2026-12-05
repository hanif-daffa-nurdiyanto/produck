import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";

const getAdminSession = cache(async () => {
  const session = await getAuth().api.getSession({ headers: await headers() });
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!session || !adminEmail || session.user.email.toLowerCase() !== adminEmail) return null;
  return session;
});

// Call from every protected data operation, not only from a layout.
const requireAdminSession = async () => {
  const session = await getAdminSession();
  if (!session) redirect("/cms/login");
  return session;
};

export { getAdminSession, requireAdminSession };
