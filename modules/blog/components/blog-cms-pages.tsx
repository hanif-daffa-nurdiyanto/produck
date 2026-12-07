import { notFound } from "next/navigation";
import { requireAdminSession } from "@/modules/auth";
import { BlogError, blogId } from "../lib/blog-validation";
import { BlogAdminList } from "./blog-admin-list";
import { BlogEditor } from "./blog-editor";
import { BlogForm } from "./blog-form";

const CmsBlogsPage = async () => { await requireAdminSession(); return <BlogAdminList />; };
const CmsNewBlogPage = async () => { await requireAdminSession(); return <BlogForm />; };
const CmsBlogEditorPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  await requireAdminSession(); const { id } = await params;
  try { blogId(id); } catch (error) { if (error instanceof BlogError) notFound(); throw error; }
  return <BlogEditor id={id} />;
};

export { CmsBlogsPage, CmsNewBlogPage, CmsBlogEditorPage };
