"use client";

import { useEffect, useRef } from "react";

export function ProcessLoop({ slug }: { slug: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const base = `/videos/cases/${slug}`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 768px)");
    const poster = () => {
      video.poster = `${base}-${wide.matches ? "1280" : "640"}.jpg`;
    };
    poster();
    wide.addEventListener("change", poster);
    if (reduce.matches) {
      return () => wide.removeEventListener("change", poster);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => {
      wide.removeEventListener("change", poster);
      observer.disconnect();
    };
  }, [base]);

  return (
    <div className="process-loop">
      <video
        ref={videoRef}
        className="process-loop__video"
        muted
        playsInline
        loop
        preload="none"
        poster={`${base}-640.jpg`}
      >
        <source media="(min-width: 768px)" src={`${base}-1280.webm`} type="video/webm" />
        <source media="(min-width: 768px)" src={`${base}-1280.mp4`} type="video/mp4" />
        <source src={`${base}-640.webm`} type="video/webm" />
        <source src={`${base}-640.mp4`} type="video/mp4" />
      </video>
      <img
        className="process-loop__poster"
        alt=""
        width={1280}
        height={720}
        src={`${base}-640.jpg`}
        srcSet={`${base}-640.jpg 640w, ${base}-1280.jpg 1280w`}
        sizes="(min-width: 1024px) 1000px, 100vw"
      />
    </div>
  );
}
