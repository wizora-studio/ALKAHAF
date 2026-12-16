import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { getSuggestionsForBlogDraft } from "@/services/seo.service";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.errorResponse) return auth.errorResponse;

  const body = (await request.json().catch(() => null)) as {
    slug?: string;
    title?: string;
    focusKeyword?: string;
    contentMarkdown?: string;
  } | null;

  if (!body) {
    return NextResponse.json({ error: "Payload required." }, { status: 400 });
  }

  try {
    const suggestions = await getSuggestionsForBlogDraft({
      slug: body.slug,
      title: body.title || "",
      focusKeyword: body.focusKeyword || "",
      contentMarkdown: body.contentMarkdown || "",
    });
    return NextResponse.json({ suggestions });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed generating suggestions." },
      { status: 500 },
    );
  }
}
