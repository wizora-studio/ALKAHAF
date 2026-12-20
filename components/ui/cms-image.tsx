"use client";

import { createContext, useContext, type ReactNode } from "react";
import Image, { type ImageProps } from "next/image";
import type { ImageProfile } from "@/lib/media-performance";

type Profiles = Record<string, ImageProfile>;
const Media = createContext<Profiles>({});

export function ImageProvider({ profiles, children }: { profiles: Profiles; children: ReactNode }) {
  const parent = useContext(Media);
  return <Media.Provider value={{ ...parent, ...profiles }}>{children}</Media.Provider>;
}

export default function CmsImage(props: ImageProps) {
  const profiles = useContext(Media);
  const photo = typeof props.src === "string" ? profiles[props.src] : undefined;
  if (!photo?.srcSet || typeof props.src !== "string") return <Image {...props} alt={props.alt} />;

  const { src, alt, priority, preload, fill, width, height, sizes, style, ...rest } = props;
  delete rest.quality;
  delete rest.unoptimized;
  // Use the stored WebPs directly, avoiding a second lossy encode by Next.
  const eager = priority || preload;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      alt={alt}
      decoding="async"
      loading={eager ? "eager" : (props.loading ?? "lazy")}
      fetchPriority={eager ? "high" : props.fetchPriority}
      width={fill ? undefined : width || photo.width}
      height={fill ? undefined : (width ? Math.round(Number(width) * photo.height / photo.width) : height || photo.height)}
      style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style}
      sizes={sizes || (width ? width + "px" : "100vw")}
      srcSet={photo.srcSet}
      src={src}
    />
  );
}
