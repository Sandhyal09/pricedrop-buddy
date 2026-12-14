import type { MetadataRoute } from "next";

const BASE = "https://pricedrop-buddy.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/ai", "/login", "/privacy"].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));
}
