import VideoGallery from "@/components/VideoGallery";
import { works, youTubeId } from "@/lib/works";

export const metadata = { title: "Project videos — Nanxi Dao" };

// Keep the original running order. New projects with a video follow automatically.
const order = ["ui-1", "ui-2", "product-3", "other-2"];
const clips = [...new Set([...order, ...Object.keys(works)])].flatMap((id) => {
  const work = works[id];
  const yt = youTubeId(work?.video);
  if (!yt) return [];
  const { title, date, types, cover } = work;
  return [{ id, yt, title: title?.split(" — ")[0] || id, date, types, cover }];
});

export default function VideosPage() {
  return <VideoGallery clips={clips} />;
}
