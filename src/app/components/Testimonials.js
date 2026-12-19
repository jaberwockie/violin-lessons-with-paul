"use client";

import { useState } from "react";
import Image from "next/image";

const testimonials = [
  { src: "/review9.jpg", width: 1316, height: 815, label: "Violin Student" },
  { src: "/review1.jpg", width: 1527, height: 569, label: "Violin Student" },
  { src: "/review7.jpg", width: 1534, height: 473, label: "Violin Student" },
  { src: "/review8.jpg", width: 1513, height: 467, label: "Violin Student" },
  { src: "/review2.jpg", width: 991, height: 140, label: "Composition Client" },
  { src: "/review3.jpg", width: 1052, height: 120, label: "Composition Client" },
  { src: "/review4.jpg", width: 986, height: 122, label: "Composition Client" },
  { src: "/review5.jpg", width: 1031, height: 204, label: "Composition Client" },
  { src: "/review6.jpg", width: 1018, height: 196, label: "Composition Client" },
];

export default function Testimonials() {
  const [lightbox, setLightbox] = useState(null);

  return (
    <section className="py-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-3xl font-serif mb-12">
          What Students and Clients Say
        </h2>

        {lightbox && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
            aria-label={`Review from ${lightbox.label}`}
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

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map(({ src, width, height, label }) => (
            <button
              key={src}
              type="button"
              onClick={() => setLightbox({ src, label })}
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
              <p className="mt-3 text-sm text-[#888884] font-sans">— {label}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}