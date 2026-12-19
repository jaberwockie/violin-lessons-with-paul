const base = "https://paullazarusviolin.com";

const posts = [
  { slug: "astral-travelling-technique", lastModified: "2025-06-15" },
  { slug: "start-practicing-the-violin-with-your-ears", lastModified: "2025-06-15" },
  { slug: "why-don't-I-sound-like-the-pros", lastModified: "2026-03-09" },
];

export default function sitemap() {
  return [
    {
      url: base,
      lastModified: "2026-12-19",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: base + "/blog",
      lastModified: "2026-03-09",
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...posts.map(({ slug, lastModified }) => ({
      url: base + "/blog/" + slug,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.6,
    })),
  ];
}