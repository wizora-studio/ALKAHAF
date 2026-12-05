import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"], // Protecting internal API routes without exposing admin URL
    },
    sitemap: "https://www.alkahafacademy.com/sitemap.xml",
  };
}
