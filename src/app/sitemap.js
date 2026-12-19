import POSTS from "./blog/publisher-posts.json";

const base = "https://paullazarusviolin.com";

export default function sitemap() {
  const latest = POSTS.map((post) => post.date).sort().pop();
  return [
    {
      url: base,
      lastModified: "2026-12-19",
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: base + "/blog",
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...POSTS.map(({ slug, date }) => ({
      url: base + "/blog/" + slug,
      lastModified: date,
      changeFrequency: "yearly",
      priority: 0.6,
    })),
  ];
}