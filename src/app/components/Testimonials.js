"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const testimonials = [
  { src: "/review9.jpg", width: 1316, height: 815, label: "Violin Student" },
  { src: "/review1.jpg", width: 1507, height: 569, label: "Violin Student" },
  { src: "/review7.jpg", width: 1507, height: 455, label: "Violin Student" },
  { src: "/review8.jpg", width: 1507, height: 455, label: "Violin Student" },
  { src: "/deep-review.jpg", width: 573, height: 207, label: "Violin Student" },
  { src: "/review2.jpg", width: 983, height: 103, label: "Composition Client" },
  { src: "/review3.jpg", width: 1017, height: 101, label: "Composition Client" },
  { src: "/review4.jpg", width: 963, height: 101, label: "Composition Client" },
  { src: "/review5.jpg", width: 1013, height: 191, label: "Composition Client" },
  { src: "/review6.jpg", width: 1018, height: 190, label: "Composition Client" },
];

export default function Testimonials() {
  const [lightbox, setLightbox] = useState(null);
  const closeRef = useRef(null);
  const returnRef = useRef(null);

  const close = () => {
    setLightbox(null);
    returnRef.current?.focus();
  };

  useEffect(() => {
    if (!lightbox) return;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="text-3xl font-serif mb-3">
          What Students and Clients Say
        </h2>
        <p className="text-sm text-[#5a5a56] font-sans mb-10">
          Taken from{" "}
          <a
            href="https://www.superprof.co.in/begin-your-violin-journey-with-professional-violinist-with-years-experience-western-classical-music.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#1e7a4c] underline underline-offset-2 hover:text-[#185c3a] transition-colors"
          >
            my Superprof
          </a>{" "}
          page and other review platforms.
        </p>

        {lightbox && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={`Review from ${lightbox.label}`}
          >
            <div
              className="relative max-w-2xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                ref={closeRef}
                onClick={close}
                className="absolute -top-10 right-0 text-white text-sm font-sans hover:text-gray-300 transition-colors"
              >
                ✕ Close
              </button>
              <img
                src={lightbox.src}
                alt={`Review from ${lightbox.label}`}
                className="rounded-xl w-full object-contain max-h-[85vh]"
              />
              <p className="mt-3 text-sm text-white/80 font-sans text-center">— {lightbox.label}</p>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {testimonials.map(({ src, width, height, label }) => (
            <button
              key={src}
              type="button"
              onClick={() => {
                returnRef.current = document.activeElement;
                setLightbox({ src, label });
              }}
              className="cursor-pointer group text-left"
            >
              <div className="relative overflow-hidden rounded-xl">
                <Image
                  src={src}
                  alt={`Review from ${label}`}
                  width={width}
                  height={height}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="w-full h-auto transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/90 text-[#1a1a18] text-xs font-sans font-medium px-3 py-1.5 rounded-full">
                    Click to enlarge
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm text-[#5a5a56] font-sans">— {label}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}