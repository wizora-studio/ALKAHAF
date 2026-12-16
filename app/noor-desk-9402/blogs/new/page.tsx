import React from "react";
import BlogEditorClient from "@/components/admin/BlogEditorClient";
import { requireAdminPage } from "@/lib/admin-auth";
import { listBlogPosts } from "@/services/blog.service";

export const dynamic = "force-dynamic";

export default async function NewBlogPostPage() {
  await requireAdminPage();
  const allPosts = await listBlogPosts();

  return (
    <BlogEditorClient
      initialPost={null}
      peerPostsMeta={allPosts.map((p) => ({
        id: p.id,
        seo_title: p.seo_title,
        meta_description: p.meta_description,
      }))}
    />
  );
}
