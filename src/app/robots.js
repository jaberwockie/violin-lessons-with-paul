const base = "https://paullazarusviolin.com";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: base + "/sitemap.xml",
  };
}