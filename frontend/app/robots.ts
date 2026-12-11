import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/user/", "/checkout"],
      },
    ],
    sitemap: "https://alkissanfoods.com/sitemap.xml",
    host: "https://alkissanfoods.com",
  };
}
