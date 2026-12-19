import Image from "next/image";
import ReactMarkdown from "react-markdown";
import home from "./home-content.json";
import Testimonials from "./components/Testimonials";

export const metadata = {
  description:
    "Online violin lessons for students 13 and above. Classical foundations, contemporary music, and a free first lesson to get you started.",
  alternates: { canonical: "/" },
};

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
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Do I need to read music to start?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. Most beginners can't read a note, and we build reading, ear-training and technique together from lesson one. Reading music might seem overwhelming, but it is far easier than learning an actual spoken language. It is merely a system of symbols and their meanings that you have to memorize. Thankfully, there is no grammar to worry about.",
          },
        },
        {
          "@type": "Question",
          name: "Is it too late to learn violin as an adult?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. I have taught students of all ages, and as long as they are keen to practice they are not at any major disadvantage. Some of my students started at 60+ years old and find themselves enjoying the experience. The only factor that can sometimes become an issue is little-finger flexibility; if you regularly practice certain exercises, it should be fine.",
          },
        },
        {
          "@type": "Question",
          name: "What is your cancellation policy?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Very simple: lessons cancelled from your side with 24 hours' notice are fully compensated, and any lesson I cancel from my side is fully compensated. For unexpected moments where you cannot give 24 hours' notice, I will still compensate the lesson as long as the frequency of such cancellations stays below once in 3 months.",
          },
        },
        {
          "@type": "Question",
          name: "How much should I practice, and when will I feel like I'm playing?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The most important question of them all. The answer is not time-based but quality-based. I would rather have you practice for 5 minutes with full focus and attention to what we focused on in the lesson instead of 1 hour of playing through a practice routine. The feeling of playing develops when a few milestones are met: decent intonation or pitch accuracy, straight bowing with a clear and even tone, and basic left-hand finger fluency.",
          },
        },
        {
          "@type": "Question",
          name: "Can I try a lesson before committing?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Your first session is 100% free.",
          },
        },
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

export default function Home() {
  return (
    <main className="bg-[#f8f7f4] text-[#1a1a18]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Hero Section */}
      <section className="min-h-screen flex flex-col justify-center items-center text-center px-6">
        <p className="text-xs uppercase tracking-widest text-[#1e7a4c] mb-4 font-sans">{home.eyebrow}</p>
        <h1 className="text-5xl md:text-6xl font-serif mb-6 tracking-tight leading-tight">{home.headline.split("\n").map((line, index) => <span key={index}>{index > 0 && <br />}{line}</span>)}</h1>
        <p className="text-lg md:text-xl max-w-xl mb-10 text-[#5a5a56] font-sans leading-relaxed">{home.intro}</p>
        <a
          href={home.booking}
          className="bg-[#1e7a4c] text-white px-8 py-3 rounded-lg text-base font-sans font-medium hover:bg-[#185c3a] transition-colors"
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
          <p className="text-base text-[#5a5a56] font-sans mb-10 max-w-xl mx-auto leading-relaxed">{home.audience}</p>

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
          <p className="text-base text-[#5a5a56] font-sans mb-10 max-w-xl mx-auto leading-relaxed">{home.learning}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
            {[
              "Proper bowing and posture technique",
              "Music reading and theory fundamentals",
              "Western classical repertoire",
              "Western contemporary music",
              "Structured practice habits",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 font-sans text-[#1a1a18]">
                <div className="w-2 h-2 rounded-full bg-[#1e7a4c] flex-shrink-0" />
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
          <p className="text-base text-[#5a5a56] font-sans text-center mb-10 leading-relaxed">{home.lessonDetails}</p>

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
                  <div className="w-2 h-2 rounded-full bg-[#1e7a4c] flex-shrink-0 mt-[7px]" />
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
            <div className="relative w-full max-w-md aspect-[2/3]">
              <Image
                src="/paul.jpg"
                alt="Paul with violin"
                fill
                sizes="(max-width: 768px) 100vw, 448px"
                className="rounded-2xl object-cover"
              />
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-serif mb-6">
              About Me
            </h2>
            <div className="text-lg leading-relaxed space-y-6 text-gray-700">
              <ReactMarkdown components={{
                p: ({ node, children }) => <p className={node.position?.start.line === 1 ? "text-lg text-[#4a4642] mb-6 max-w-2xl mx-auto" : undefined}>{children}</p>,
                a: (props) => <a href={props.href} target="_blank" rel="noopener noreferrer" className="text-[#7d6128] underline hover:opacity-80">{props.children}</a>,
              }}>{home.bio}</ReactMarkdown>
              <ul className="mt-6 space-y-2 text-sm text-[#5a5a56] font-sans">
                <li>MA in Psychology; years in mental health before going full-time</li>
                <li>Studied with the pedagogue Joy Lee</li>
                <li>14+ years playing; full-time violinist, composer and writer</li>
                <li>Performed at weddings, private events and charity concerts</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Testimonials />

      {/* FAQ */}
      <section className="py-20 px-6 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-serif mb-10 text-center">
            Common Questions
          </h2>
          <div className="space-y-8">
            {[
              {
                q: "Do I need to read music to start?",
                a: "No. Most beginners can't read a note, and we build reading, ear-training and technique together from lesson one. Reading music might seem overwhelming, but it is far easier than learning an actual spoken language. It is merely a system of symbols and their meanings that you have to memorize. Thankfully, there is no grammar to worry about.",
              },
              {
                q: "Is it too late to learn violin as an adult?",
                a: "No. I have taught students of all ages, and as long as they are keen to practice they are not at any major disadvantage. Some of my students started at 60+ years old and find themselves enjoying the experience. The only factor that can sometimes become an issue is little-finger flexibility; if you regularly practice certain exercises, it should be fine.",
              },
              {
                q: "What is your cancellation policy?",
                a: "Very simple: lessons cancelled from your side with 24 hours' notice are fully compensated, and any lesson I cancel from my side is fully compensated. For unexpected moments where you cannot give 24 hours' notice, I will still compensate the lesson as long as the frequency of such cancellations stays below once in 3 months.",
              },
              {
                q: "How much should I practice, and when will I feel like I'm playing?",
                a: "The most important question of them all. The answer is not time-based but quality-based. I would rather have you practice for 5 minutes with full focus and attention to what we focused on in the lesson instead of 1 hour of playing through a practice routine. The feeling of playing develops when a few milestones are met: decent intonation or pitch accuracy, straight bowing with a clear and even tone, and basic left-hand finger fluency.",
              },
              {
                q: "Can I try a lesson before committing?",
                a: "Yes. Your first session is 100% free.",
              },
            ].map(({ q, a }) => (
              <div key={q}>
                <h3 className="text-lg font-serif mb-2">{q}</h3>
                <p className="text-base text-[#5a5a56] font-sans leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 px-6 bg-[#1e7a4c]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-serif text-white mb-4">
            Ready to start?
          </h2>
          <p className="text-white font-sans text-lg mb-8">{home.offer}</p>
          <a
            href={home.booking}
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
            href={`mailto:${home.email}`}
            className="text-[#1e7a4c] underline underline-offset-2 hover:text-[#185c3a] transition-colors"
          >
            {home.email}
          </a>
        </p>
      </section>

    </main>
  );
}