import { MetadataRoute } from "next";
import { COURSES_DATA } from "@/lib/courses-data";
import { listBlogPosts } from "@/services/blog.service";
import { listCmsPages } from "@/services/cms.service";

export const dynamic = "force-dynamic";

type RouteConfig = {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  lastModified?: string;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.alkahafacademy.com";

  const staticRoutes: RouteConfig[] = [
    { path: "", priority: 1.0, changeFrequency: "daily", lastModified: "2026-11-20T18:45:00+05:00" },
    { path: "/courses", priority: 0.95, changeFrequency: "weekly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/programs", priority: 0.9, changeFrequency: "weekly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/online-classes", priority: 0.9, changeFrequency: "weekly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/free-trial", priority: 0.9, changeFrequency: "weekly", lastModified: "2026-11-12T19:34:58+05:00" },
    { path: "/admissions", priority: 0.9, changeFrequency: "weekly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/pricing", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/teachers", priority: 0.85, changeFrequency: "monthly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/faq", priority: 0.8, changeFrequency: "monthly", lastModified: "2026-11-12T19:34:58+05:00" },
    { path: "/blog", priority: 0.8, changeFrequency: "weekly", lastModified: "2026-11-12T19:34:58+05:00" },
    { path: "/about", priority: 0.75, changeFrequency: "monthly", lastModified: "2026-11-20T18:45:00+05:00" },
    { path: "/schedule", priority: 0.75, changeFrequency: "weekly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/online-quran-classes-saudi-arabia", priority: 0.9, changeFrequency: "weekly", lastModified: "2026-12-01T08:15:00+05:00" },
    { path: "/online-quran-classes-uk", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/online-quran-classes-usa", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/online-quran-classes-canada", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/online-quran-classes-australia", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/online-quran-classes-europe", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-11T18:45:18+05:00" },
    { path: "/online-quran-classes-germany", priority: 0.8, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/online-quran-classes-france", priority: 0.8, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/online-quran-classes-netherlands", priority: 0.8, changeFrequency: "weekly", lastModified: "2026-11-11T18:45:18+05:00" },
    { path: "/online-quran-classes-ireland", priority: 0.8, changeFrequency: "weekly", lastModified: "2026-11-11T18:45:18+05:00" },
    { path: "/online-quran-classes-spain", priority: 0.8, changeFrequency: "weekly", lastModified: "2026-11-11T18:45:18+05:00" },
    { path: "/online-quran-classes-italy", priority: 0.8, changeFrequency: "weekly", lastModified: "2026-11-11T18:45:18+05:00" },
    { path: "/online-hifz-classes", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-12T19:34:58+05:00" },
    { path: "/quran-classes-for-kids", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/quran-classes-for-sisters", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/quran-classes-for-adults", priority: 0.85, changeFrequency: "weekly", lastModified: "2026-11-11T17:46:21+05:00" },
    { path: "/contact", priority: 0.7, changeFrequency: "monthly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly", lastModified: "2026-10-15T16:27:11+05:00" },
    { path: "/terms-conditions", priority: 0.3, changeFrequency: "yearly", lastModified: "2026-10-15T16:27:11+05:00" },
  ];

  const [cmsPages, liveBlogs] = await Promise.all([
    listCmsPages().catch(() => []),
    listBlogPosts({ publishedOnly: true }).catch(() => []),
  ]);

  const cmsByPath = new Map(
    cmsPages.map((p) => [p.route_path === "/" ? "" : p.route_path, p]),
  );

  const visibleStatic = staticRoutes
    .filter((r) => {
      const cms = cmsByPath.get(r.path);
      if (!cms) return true;
      return cms.is_published && !cms.seo.noindex;
    })
    .map((r) => {
      const cms = cmsByPath.get(r.path);
      return {
        ...r,
        lastModified: cms?.updated_at || r.lastModified,
      };
    });

  const courseRoutes: RouteConfig[] = COURSES_DATA.filter((course) => {
    const cms = cmsByPath.get(`/courses/${course.slug}`);
    return !cms || (cms.is_published && !cms.seo.noindex);
  }).map((course) => ({
    path: `/courses/${course.slug}`,
    priority: 0.9,
    changeFrequency: "weekly",
    lastModified: cmsByPath.get(`/courses/${course.slug}`)?.updated_at || "2026-10-15T16:27:11+05:00",
  }));

  const blogRoutes: RouteConfig[] = liveBlogs
    .filter((post) => post.status === "published" && !post.noindex)
    .map((post) => ({
      path: `/blog/${post.slug}`,
      priority: 0.75,
      changeFrequency: "monthly",
      lastModified: post.updated_at || post.published_at || new Date().toISOString(),
    }));

  const allRoutes = [...visibleStatic, ...courseRoutes, ...blogRoutes];

  return allRoutes.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: route.lastModified ? new Date(route.lastModified) : new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
