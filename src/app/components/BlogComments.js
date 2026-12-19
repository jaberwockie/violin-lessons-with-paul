"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

function Comments({ slug }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(true);
  const [reply, setReply] = useState(null);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/comments?slug=${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setComments((await response.json()).comments);
      })
      .catch((error) => { if (error.name !== "AbortError") setAvailable(false); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug]);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setSending(true);
    setMessage("");
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, slug, parent_id: reply?.id || null }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      form.reset();
      setReply(null);
      setMessage("Thank you! Your comment has been submitted for approval.");
    } catch (error) {
      setMessage(error.message || "Unable to submit. Please try again.");
    } finally {
      setSending(false);
    }
  }

  function commentCard(comment, canReply) {
    return (
      <div className="py-4" key={comment.id}>
        <div className="flex gap-3 items-baseline flex-wrap">
          <strong>{comment.name}</strong>
          <time dateTime={comment.created_at} className="text-sm text-[#74746e]">
            {new Date(comment.created_at).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" })}
          </time>
        </div>
        <p className="mt-2 whitespace-pre-wrap break-words text-[#3a3a38]">{comment.body}</p>
        {canReply && <button type="button" onClick={() => setReply(comment)} className="mt-2 text-sm text-[#185c3a] underline">Reply</button>}
      </div>
    );
  }

  if (!available) return null;
  return (
    <section id="comments" className="bg-[#f8f7f4] border-t border-[#deded8] px-6 py-12 text-[#1a1a18]">
      <div className="max-w-2xl mx-auto">
        <h2 className="font-serif text-3xl mb-4">Comments{comments.length ? ` (${comments.length})` : ""}</h2>
        {loading ? <p className="text-sm text-[#74746e]">Loading comments…</p> :
          comments.length === 0 ? <p className="text-[#5a5a56] mb-6">Share your thoughts or ask a question.</p> :
          <div className="divide-y divide-[#deded8] mb-8">
            {comments.filter((comment) => !comment.parent_id).map((comment) => (
              <div key={comment.id}>
                {commentCard(comment, true)}
                <div className="ml-5 pl-5 border-l border-[#deded8]">
                  {comments.filter((child) => child.parent_id === comment.id).map((child) => commentCard(child, false))}
                </div>
              </div>
            ))}
          </div>}
        <form onSubmit={submit} className="space-y-4" id="comment-form">
          <h3 className="font-serif text-2xl">{reply ? `Reply to ${reply.name}` : "Leave a comment"}</h3>
          {reply && <button type="button" onClick={() => setReply(null)} className="text-sm text-[#185c3a] underline">Cancel reply</button>}
          <p className="text-sm text-[#5a5a56]">Comments are reviewed before publication.</p>
          <label className="block">Name
            <input name="name" maxLength={80} required autoComplete="name" className="mt-1 w-full rounded-lg border border-[#b9b9b2] bg-white p-3" />
          </label>
          <label className="block">Email <span className="text-sm text-[#5a5a56]">(optional, kept private)</span>
            <input name="email" type="email" maxLength={254} autoComplete="email" className="mt-1 w-full rounded-lg border border-[#b9b9b2] bg-white p-3" />
          </label>
          <label className="block">Comment
            <textarea name="body" minLength={5} maxLength={2000} required rows={5} className="mt-1 w-full rounded-lg border border-[#b9b9b2] bg-white p-3" />
          </label>
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <button type="submit" disabled={sending || loading} className="rounded-lg bg-[#185c3a] px-6 py-3 text-white hover:bg-[#164b31] disabled:opacity-60">{sending ? "Submitting…" : "Submit comment"}</button>
          {message && <p role="status" className="text-sm">{message}</p>}
        </form>
      </div>
    </section>
  );
}

export default function BlogComments() {
  const pathname = usePathname();
  const match = pathname?.match(/^\/blog\/([^/]+)\/?$/);
  if (!match) return null;
  const slug = decodeURIComponent(match[1]);
  return <Comments key={slug} slug={slug} />;
}
