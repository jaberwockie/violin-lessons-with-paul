"use client";

import { useState } from "react";

export default function Home() {
  const [lightbox, setLightbox] = useState(null);

  const testimonials = [
    { src: "/review9.jpg", label: "Violin Student" },
    { src: "/review1.jpg", label: "Violin Student" },
    { src: "/review7.jpg", label: "Violin Student" },
    { src: "/review8.jpg", label: "Violin Student" },
    { src: "/review2.jpg", label: "Composition Client" },
    { src: "/review3.jpg", label: "Composition Client" },
    { src: "/review4.jpg", label: "Composition Client" },
    { src: "/review5.jpg", label: "Composition Client" },
    { src: "/review6.jpg", label: "Composition Client" },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        url: "https://paullazarusviolin.com",
        name: "Violin Lessons With Paul",
      },
      {
        "@type": "Person",
        name: "Paul Lazarus",
        jobTitle: "Violin Teacher",
        email: "mailto:contact@paullazarusviolin.com",
        url: "https://paullazarusviolin.com",
        description:
          "Full-time violinist, freelance composer and violin teacher, playing for over 14 years.",
        knowsAbout: [
          "Violin",
          "Violin pedagogy",
          "Bow technique",
          "Intonation",
          "Music theory",
        ],
      },
      {
        "@type": "Service",
        name: "Online violin lessons",
        serviceType: "Violin lessons",
        provider: { "@type": "Person", name: "Paul Lazarus" },
        areaServed: "Worldwide",
        offers: {
          "@type": "Offer",
          name: "Free first lesson",
          price: "0",
          priceCurrency: "USD",
        },
      },
    ],
  };

  return (
    <main className="bg-[#f8f7f4] text-[#1a1a18]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Lightbox Modal */}
{lightbox && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
    onClick={() => setLightbox(null)}
  >
    <div
      className="relative max-w-2xl w-full"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() => setLightbox(null)}
        className="absolute -top-10 right-0 text-white text-sm font-sans hover:text-gray-300 transition-colors"
      >
        ✕ Close
      </button>
      <img
        src={lightbox.src}
        alt={`Review from ${lightbox.label}`}
        className="rounded-xl w-full object-contain max-h-[85vh]"
      />
      <p className="mt-3 text-sm text-white/60 font-sans text-center">— {lightbox.label}</p>
    </div>
  </div>
)}
      {/* Hero Section */}
      <section className="min-h-screen flex flex-col justify-center items-center text-center px-6">
        <p className="text-xs uppercase tracking-widest text-[#28a066] mb-4 font-sans">
          Online Lessons · Beginners welcome
        </p>
        <h1 className="text-5xl md:text-6xl font-serif mb-6 tracking-tight leading-tight">
          Learn Violin With<br />Paul Lazarus
        </h1>
        <p className="text-lg md:text-xl max-w-xl mb-10 text-[#5a5a56] font-sans leading-relaxed">
          Classical foundations, contemporary music, and a free first lesson to get you started.
        </p>
        <a
          href="https://wa.me/919962448276"
          className="bg-[#27b56e] text-white px-8 py-3 rounded-lg text-base font-sans font-medium hover:bg-[#22a062] transition-colors"
        >
          Book Your Free Trial
        </a>
      </section>

      {/* Who It's For */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-serif mb-4">
            Is This For You?
          </h2>
          <p className="text-base text-[#5a5a56] font-sans mb-10 max-w-xl mx-auto leading-relaxed">
            My lessons are for teens and adults who are passionate about music. Ideally, for those who can set aside a minimum of 30 minutes a day to practise at home.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { title: "Complete beginner?", desc: "Perfect, we'll start from scratch." },
              { title: "Have some experience?", desc: "We'll build on what you know." },
              { title: "Carnatic/Hindustani → Western?", desc: "Made successful transitions with many students." },
              { title: "Need structure?", desc: "You'll have a clear progression plan." },
            ].map(({ title, desc }) => (
              <div
                key={title}
                className="bg-[#e2f5ed] border border-[#b0dfc6] rounded-xl p-4 text-left"
              >
                <p className="text-sm font-medium text-[#185c3a] mb-1 font-sans">{title}</p>
                <p className="text-xs text-[#2d7a52] font-sans leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What You'll Learn */}
      <section className="py-20 px-6 bg-[#f8f7f4]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-serif mb-4">
            What You&apos;ll Learn
          </h2>
          <p className="text-base text-[#5a5a56] font-sans mb-10 max-w-xl mx-auto leading-relaxed">
            Each student gets a customised progression plan, but here are the universal elements every lesson includes.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
            {[
              "Proper bowing and posture technique",
              "Music reading and theory fundamentals",
              "Western classical repertoire",
              "Western contemporary music",
              "Structured practice habits",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 font-sans text-[#1a1a18]">
                <div className="w-2 h-2 rounded-full bg-[#27b56e] flex-shrink-0" />
                <span className="text-base">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Online Setup */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-serif mb-4 text-center">
            Online Lessons
          </h2>
          <p className="text-base text-[#5a5a56] font-sans text-center mb-10 leading-relaxed">
            Lessons are 45 minutes long and conducted via Google Meet. Once we agree on a time, I&apos;ll share a link you can bookmark for every session. Payments are made in advance, either per session or for a set of four.
          </p>

          <div className="bg-[#f8f7f4] border border-[#deded8] rounded-2xl p-6 md:p-8">
            <p className="text-sm font-medium text-[#3a3a38] font-sans mb-4">
              For the best experience, please:
            </p>
            <div className="flex flex-col gap-3">
              {[
                "Tune your violin before the session begins",
                "Ensure good lighting in the room",
                "Join from a laptop, large-screen tablet, or computer.",
                "Have enough space to play freely.",
                "Position your camera to capture your upper body and arms.",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 font-sans text-[#1a1a18]">
                  <div className="w-2 h-2 rounded-full bg-[#27b56e] flex-shrink-0 mt-[7px]" />
                  <span className="text-base leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 px-6 bg-[#f8f7f4]">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="flex justify-center">
            <img
              src="/paul.jpg"
              alt="Paul with violin"
              className="rounded-2xl w-full max-w-md object-cover"
            />
          </div>

          <div>
            <h2 className="text-3xl font-serif mb-6">
              About Me
            </h2>
            <div className="text-lg leading-relaxed space-y-6 text-gray-700">

        <p className="text-lg text-[#4a4642] mb-6 max-w-2xl mx-auto">
          Greetings! future violinist,
        </p>

        <p>
          My name is Paul Lazarus, and I&apos;ve been playing the violin for over 14 years now.
        </p>

        <p>
          During this journey, I’ve had the honour of studying under many experienced violinists, most notably the respected pedagogue{" "}
          <a
            href="https://www.youtube.com/@JoyLeeViolin"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#c6a75e] underline hover:opacity-80"
          >
            Joy Lee
          </a>.
        </p>

        <p>
          Although I have a master&apos;s degree in psychology and worked in mental health, my love for the violin and music eventually led me to switch careers. Today, I am a full-time violinist, freelance composer, and writer.
        </p>

        <p>
          I&rsquo;ve performed at private events, weddings, and charity concerts, but what motivates me the most is planting new strings. For me, watching students improve and move from one breakthrough to another is incredibly fulfilling.
              </p>
            </div>
          </div>
        </div>
      </section>

         {/* Testimonials */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-serif mb-12">
            What Students and Clients Say
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map(({ src, label }) => (
              <div
                key={src}
                className="cursor-pointer group"
                onClick={() => setLightbox({ src, label })}
              >
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src={src}
                    alt={`Review from ${label}`}
                    className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 text-[#1a1a18] text-xs font-sans font-medium px-3 py-1.5 rounded-full">
                      Click to enlarge
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-sm text-[#888884] font-sans">— {label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-6 bg-[#27b56e]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-serif text-white mb-4">
            Ready to start?
          </h2>
          <p className="text-white/80 font-sans text-lg mb-8">
            Your first lesson is completely free. No commitment required.
          </p>
          <a
            href="https://wa.me/919962448276"
            className="inline-block bg-white text-[#185c3a] px-8 py-3 rounded-lg font-sans font-medium text-base hover:bg-[#e2f5ed] transition-colors"
          >
            Book Your Free Trial
          </a>
        </div>
      </section>

      {/* Support */}
      <section className="py-16 px-6 bg-[#f8f7f4] text-center">
        <h2 className="text-2xl font-serif mb-4">Questions?</h2>
        <p className="text-base font-sans text-[#5a5a56]">
          Send an email to{" "}
          <a
            href="mailto:contact@paullazarusviolin.com"
            className="text-[#27b56e] underline underline-offset-2 hover:text-[#185c3a] transition-colors"
          >
            contact@paullazarusviolin.com
          </a>
        </p>
      </section>

    </main>
  );
}
