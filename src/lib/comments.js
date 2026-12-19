import { createHmac } from "node:crypto";
import publisherPosts from "@/app/blog/publisher-posts.json";

export const configured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
const slugs = new Set([
  ...publisherPosts.map((post) => post.slug),
  "astral-travelling-technique",
  "start-practicing-the-violin-with-your-ears",
  "why-don't-I-sound-like-the-pros",
]);
export const validSlug = (slug) => slugs.has(slug);
export const validId = (id) => typeof id === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);

export async function database(path, options = {}) {
  const key = process.env.SUPABASE_SECRET_KEY;
  const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.message || "Database request failed");
  }
  const result = await response.text();
  return result ? JSON.parse(result) : null;
}

export function visitorHash(request) {
  const ip = request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "unknown";
  return createHmac("sha256", process.env.SUPABASE_SECRET_KEY).update(ip.split(",")[0].trim()).digest("hex");
}

export async function notifyOwner(comment) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `comment-${comment.id}`,
    },
    body: JSON.stringify({
      from: process.env.COMMENTS_FROM_EMAIL || "Violin Website <onboarding@resend.dev>",
      to: [process.env.COMMENTS_OWNER_EMAIL],
      subject: "New violin website comment awaiting approval",
      text: `Article: https://paullazarusviolin.com/blog/${encodeURIComponent(comment.slug)}\n\nFrom: ${comment.name}\n\n${comment.body}\n\nReview this comment: https://paullazarusviolin.com/admin/comments\n`,
    }),
  });
  if (!response.ok) throw new Error("Notification delivery failed");
  await database(`blog_comments?id=eq.${comment.id}`, {
    method: "PATCH",
    body: JSON.stringify({ notified_at: new Date().toISOString() }),
  });
}
