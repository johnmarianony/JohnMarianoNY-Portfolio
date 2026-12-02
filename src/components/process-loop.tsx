"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export function ProcessLoop({ slug }: { slug: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const poster = `/videos/cases/${slug}.jpg`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="process-loop">
      <video
        ref={videoRef}
        className="process-loop__video"
        muted
        playsInline
        loop
        preload="none"
        poster={poster}
      >
        <source src={`/videos/cases/${slug}.webm`} type="video/webm" />
        <source src={`/videos/cases/${slug}.mp4`} type="video/mp4" />
      </video>
      <Image className="process-loop__poster" src={poster} alt="" width={960} height={540} />
    </div>
  );
}
