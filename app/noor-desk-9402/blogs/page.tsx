import React from "react";
import BlogListClient from "@/components/admin/BlogListClient";
import { requireAdminPage } from "@/lib/admin-auth";
import { listBlogPosts } from "@/services/blog.service";

export const dynamic = "force-dynamic";

export default async function AdminBlogsPage() {
  await requireAdminPage();
  const posts = await listBlogPosts();

  return <BlogListClient initialPosts={posts} />;
}
