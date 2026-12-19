import ReactMarkdown from "react-markdown";
import Image from "next/image";
import Link from "next/link";

import post from "./post.json";

const slug = "methods-of-visualizing-the-bow-part-1";
const cover = post.cover || "/og.jpg";

export const metadata = {
  title: post.title,
  description: post.excerpt,
  alternates: { canonical: "/blog/" + slug },
  openGraph: {
    type: "article",
    title: post.title,
    description: post.excerpt,
    url: "/blog/" + slug,
    images: [{ url: cover, alt: post.coverAlt || "" }],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  headline: post.title,
  description: post.excerpt,
  datePublished: post.date,
  dateModified: post.date,
  author: { "@type": "Person", name: "Paul Lazarus", url: "https://paullazarusviolin.com" },
  mainEntityOfPage: "https://paullazarusviolin.com/blog/" + slug,
  image: "https://paullazarusviolin.com" + cover,
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function BlogPost() {
  return (
    <main className="bg-[#f8f7f4] text-[#1a1a18] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="pt-24 pb-12 px-6 text-center border-b border-[#deded8]">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="text-xs uppercase tracking-widest text-[#27b56e] font-medium font-sans">
              {post.tag}
            </span>
            <span className="text-[#deded8]">·</span>
            <time className="text-sm text-[#888884] font-sans">{formatDate(post.date)}</time>
          </div>
          <h1 className="text-4xl md:text-5xl font-serif leading-tight mb-6">
            {post.title}
          </h1>
          <p className="text-lg text-[#5a5a56] font-sans">{post.excerpt}</p>
          <p className="mt-4 text-sm text-[#5a5a56] font-sans">
            By{" "}
            <Link
              href="/#about"
              className="underline underline-offset-2 hover:text-[#27b56e] transition-colors"
            >
              Paul Lazarus
            </Link>{" "}
            · violin teacher and composer
          </p>
        </div>
      </section>

      {post.cover && <img src={post.cover} alt={post.coverAlt} className="w-full object-cover" />}

      <article className="py-16 px-6">
        <div className="max-w-2xl mx-auto text-lg leading-relaxed text-[#3a3a38] space-y-6 prose">
          <ReactMarkdown
            components={{
              img: ({node, ...props}) => (
                <span style={{display: "block", position: "relative", width: "100%", marginTop: "1.5rem", marginBottom: "1.5rem"}}>
                  <Image
                    src={props.src}
                    alt={props.alt || ""}
                    fill
                    sizes="(max-width: 672px) 100vw, 672px"
                    style={{position: "relative", borderRadius: "0.75rem", objectFit: "cover"}}
                  />
                </span>
              ),
              h2: ({node, ...props}) => (
                <h2 style={{fontFamily: "var(--font-serif)", fontSize: "1.5rem", fontWeight: "600", color: "#1a1a18", marginTop: "2rem", marginBottom: "0.75rem"}} {...props} />
              ),
              h3: ({node, ...props}) => (
                <h3 style={{fontFamily: "var(--font-serif)", fontSize: "1.25rem", fontWeight: "600", color: "#1a1a18", marginTop: "1.5rem", marginBottom: "0.5rem"}} {...props} />
              ),
              p: ({node, ...props}) => (
                <p style={{marginBottom: "1.25rem", fontFamily: "var(--font-sans)"}} {...props} />
              ),
              strong: ({node, ...props}) => (
                <strong style={{fontWeight: "700", color: "#1a1a18"}} {...props} />
              ),
              ul: ({node, ...props}) => (
                <ul style={{listStyleType: "disc", paddingLeft: "1.5rem", marginBottom: "1.25rem", fontFamily: "var(--font-sans)"}} {...props} />
              ),
              li: ({node, ...props}) => (
                <li style={{marginBottom: "0.5rem"}} {...props} />
              ),
              ol: ({node, ...props}) => (
                <ol style={{listStyleType: "decimal", paddingLeft: "1.5rem", marginBottom: "1.25rem", fontFamily: "var(--font-sans)"}} {...props} />
              ),
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>
      </article>

      <section className="py-12 px-6 border-t border-[#deded8]">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl font-serif mb-4">Related articles</h2>
          <ul className="space-y-2">
            <li>
              <a
                href="/blog/why-don't-I-sound-like-the-pros"
                className="text-[#27b56e] underline underline-offset-4 hover:text-[#185c3a] transition-colors font-sans"
              >
                Why Don&apos;t You Sound Like A Pro Yet?
              </a>
            </li>
            <li>
              <a
                href="/blog/astral-travelling-technique"
                className="text-[#27b56e] underline underline-offset-4 hover:text-[#185c3a] transition-colors font-sans"
              >
                Start Astral Travelling for Better Musical Perception
              </a>
            </li>
          </ul>
        </div>
      </section>

      <section className="py-12 px-6 border-t border-[#deded8] text-center">
        <a
          href="/blog"
          className="text-sm text-[#27b56e] underline underline-offset-4 hover:text-[#185c3a] transition-colors font-sans block mb-10"
        >
          ← Back to all articles
        </a>
        <p className="text-lg text-[#5a5a56] mb-6 max-w-lg mx-auto font-sans leading-relaxed">
          Want to work on these ideas with guidance? Book a free trial lesson.
        </p>
        <a
          href="https://wa.me/919962448276"
          className="bg-[#27b56e] text-white px-8 py-3 rounded-lg text-base font-sans font-medium hover:bg-[#22a062] transition-colors"
        >
          Book a Free Trial Lesson
        </a>
      </section>

    </main>
  );
}
