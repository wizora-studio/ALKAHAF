import React from "react";
import { notFound } from "next/navigation";
import BlogEditorClient from "@/components/admin/BlogEditorClient";
import { requireAdminPage } from "@/lib/admin-auth";
import {
  getBlogPostById,
  listBlogPosts,
  listBlogRevisions,
} from "@/services/blog.service";
import { getSuggestionsForBlogDraft } from "@/services/seo.service";

export const dynamic = "force-dynamic";

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;

  const post = await getBlogPostById(id);
  if (!post) notFound();

  const [revisions, suggestions, allPosts] = await Promise.all([
    listBlogRevisions(post.id),
    getSuggestionsForBlogDraft({
      slug: post.slug,
      title: post.title,
      focusKeyword: post.focus_keyword,
      contentMarkdown: post.content_markdown,
    }),
    listBlogPosts(),
  ]);

  return (
    <BlogEditorClient
      initialPost={post}
      initialRevisions={revisions}
      initialSuggestions={suggestions}
      peerPostsMeta={allPosts.map((p) => ({
        id: p.id,
        seo_title: p.seo_title,
        meta_description: p.meta_description,
      }))}
    />
  );
}
