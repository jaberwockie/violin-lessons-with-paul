import { timingSafeEqual } from "node:crypto";
import { configured, database, notifyOwner, validId } from "@/lib/comments";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" };

function authorized(request) {
  const secret = process.env.COMMENTS_ADMIN_PASSWORD;
  const auth = request.headers.get("authorization");
  if (!secret || !auth?.startsWith("Basic ")) return false;
  const candidate = Buffer.from(auth.slice(6), "base64");
  const expected = Buffer.from(`paul:${secret}`);
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

function authenticationRequired() {
  return new Response("Sign in with your comment moderator credentials.", {
    status: 401,
    headers: { ...headers, "WWW-Authenticate": 'Basic realm="Violin comment moderation", charset="UTF-8"' },
  });
}

function escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}

function html(contents) {
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Comment moderation</title><style>
  body{font:16px system-ui,sans-serif;background:#f8f7f4;color:#1a1a18;margin:0}main{max-width:850px;margin:auto;padding:32px 20px}h1{font:36px Georgia,serif}article{border:1px solid #deded8;background:white;padding:20px;margin:16px 0;border-radius:12px}p{white-space:pre-wrap;overflow-wrap:anywhere}small{color:#5a5a56}button{padding:10px 16px;border-radius:6px;border:1px solid #185c3a;background:white;color:#185c3a;cursor:pointer;margin:4px}button[value=approved]{background:#185c3a;color:white}a{color:#185c3a}
  </style></head><body><main><h1>Comment moderation</h1>${contents}</main></body></html>`, {
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
  });
}

export async function GET(request) {
  if (!authorized(request)) return authenticationRequired();
  if (!configured()) return html("<p>Comment storage is unavailable.</p>");
  try {
    const comments = await database("blog_comments?select=id,slug,name,email,body,status,created_at,parent_id,notified_at&order=created_at.desc&limit=500");
    const cards = (status) => comments.filter((comment) => comment.status === status).map((comment) => `
      <article><strong>${escape(comment.name)}</strong> · <small>${escape(new Date(comment.created_at).toLocaleString("en"))}</small>
      <p><a href="/blog/${encodeURIComponent(comment.slug)}">${escape(comment.slug)}</a> ${comment.parent_id ? "(reply)" : ""}${comment.email ? `<br><small>${escape(comment.email)}</small>` : ""}</p>
      <p>${escape(comment.body)}</p><small>${comment.notified_at ? "Email notification sent" : "Email notification pending"}</small>
      <form method="post"><input type="hidden" name="id" value="${escape(comment.id)}">
      ${status !== "approved" ? '<button name="action" value="approved">Approve</button>' : ""}
      ${status !== "rejected" ? '<button name="action" value="rejected">Reject / hide</button>' : ""}
      ${!comment.notified_at ? '<button name="action" value="notify">Retry email</button>' : ""}
      </form></article>`).join("");
    return html(`<p>Review new comments before they appear on the website.</p><h2>Pending</h2>${cards("pending") || "<p>No pending comments.</p>"}<h2>Approved</h2>${cards("approved") || "<p>No approved comments.</p>"}<h2>Rejected</h2>${cards("rejected") || "<p>No rejected comments.</p>"}`);
  } catch {
    return html("<p>Could not load comments. Please refresh.</p>");
  }
}

export async function POST(request) {
  if (!authorized(request)) return authenticationRequired();
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response("Invalid origin", { status: 403, headers });
  const { id, action } = Object.fromEntries(await request.formData());
  if (!validId(id) || !["approved", "rejected", "notify"].includes(action)) return new Response("Invalid action", { status: 400, headers });
  try {
    if (action === "notify") {
      const [comment] = await database(`blog_comments?id=eq.${id}&select=id,slug,name,body,notified_at`);
      if (comment && !comment.notified_at) await notifyOwner(comment);
    } else {
      await database("rpc/moderate_blog_comment", { method: "POST", body: JSON.stringify({ p_id: id, p_status: action }) });
    }
    return new Response(null, { status: 303, headers: { ...headers, Location: "/admin/comments" } });
  } catch {
    return html('<p>The action could not be completed.</p><p><a href="/admin/comments">Return to moderation</a></p>');
  }
}
