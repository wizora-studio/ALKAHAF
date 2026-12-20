import type { ImageProps } from "next/image";
import { getImageProfiles } from "@/services/media-profiles";
import CmsImage, { ImageProvider } from "./cms-image";

export async function MediaScope({ sources, children }: {
  sources: (string | undefined)[];
  children: React.ReactNode;
}) {
  const profiles = await getImageProfiles(sources).catch(() => ({}));
  if (!Object.keys(profiles).length) return children;
  return <ImageProvider profiles={profiles}>{children}</ImageProvider>;
}

export default function ServerImage(props: ImageProps) {
  return (
    <MediaScope sources={[typeof props.src === "string" ? props.src : undefined]}>
      <CmsImage {...props} />
    </MediaScope>
  );
}
