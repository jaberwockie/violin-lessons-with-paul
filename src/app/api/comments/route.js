import { configured, database, notifyOwner, validId, validSlug, visitorHash } from "@/lib/comments";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!validSlug(slug)) return Response.json({ error: "Invalid article." }, { status: 400 });
  if (!configured()) return Response.json({ error: "Comments are temporarily unavailable." }, { status: 503 });
  try {
    const comments = await database(`blog_comments?slug=eq.${encodeURIComponent(slug)}&status=eq.approved&select=id,name,body,parent_id,created_at&order=created_at.asc&limit=500`);
    return Response.json({ comments }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Comments are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request) {
  if (!configured()) return Response.json({ error: "Comments are temporarily unavailable." }, { status: 503 });
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return Response.json({ error: "Invalid origin." }, { status: 403 });
  }
  const raw = await request.text();
  if (raw.length > 12000) return Response.json({ error: "Comment is too long." }, { status: 413 });
  let data;
  try { data = JSON.parse(raw); } catch { return Response.json({ error: "Invalid comment." }, { status: 400 }); }
  if (!data || typeof data !== "object") return Response.json({ error: "Invalid comment." }, { status: 400 });
  const { slug, parent_id, website } = data;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const body = typeof data.body === "string" ? data.body.trim() : "";
  if (!validSlug(slug) || !name || name.length > 80 || body.length < 5 || body.length > 2000 || (parent_id && !validId(parent_id))) {
    return Response.json({ error: "Enter a name and a comment of 5–2,000 characters." }, { status: 400 });
  }
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return Response.json({ error: "Enter a valid email address or leave it blank." }, { status: 400 });
  }
  if (website) return Response.json({ success: true }, { status: 201 });
  try {
    const id = await database("rpc/submit_blog_comment", {
      method: "POST",
      body: JSON.stringify({ p_slug: slug, p_name: name, p_email: email || null, p_body: body, p_parent: parent_id || null, p_visitor: visitorHash(request) }),
    });
    try {
      await notifyOwner({ id, slug, name, body });
    } catch {
      console.error("A comment was saved but notification delivery failed", id);
    }
    return Response.json({ success: true }, { status: 201 });
  } catch (error) {
    if (error.message === "RATE_LIMIT") return Response.json({ error: "Please wait before submitting another comment." }, { status: 429 });
    if (error.message === "INVALID_PARENT") return Response.json({ error: "This reply is no longer available." }, { status: 400 });
    return Response.json({ error: "Could not save your comment. Please try again." }, { status: 503 });
  }
}
