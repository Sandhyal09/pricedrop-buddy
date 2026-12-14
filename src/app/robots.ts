import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/account", "/add", "/scan", "/proof", "/auth"] },
    sitemap: "https://pricedrop-buddy.vercel.app/sitemap.xml",
  };
}
