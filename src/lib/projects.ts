import { getImage } from "astro:assets";
import { cmsFileUrl, idOf, mediaUrl, populated, withBase, type Category, type Media, type Project } from "./cms";

const AURORA = "linear-gradient(135deg, #6fcbff 0%, #c7b5ff 48%, #ffb8df 100%)";

export function projectBackground(project: Project) {
  const theme = project.theme ?? {};
  if (theme.backgroundType === "aurora") return AURORA;
  return theme.background || "#e9e7dc";
}

export const projectHref = (category: Category, project: Project) =>
  withBase(`projects/${category.slug}/${project.slug}/`);

export const inCategory = (project: Project, category: Category) =>
  project.categories?.some((c) => idOf(c) === category.id) ?? false;

export const isPortrait = (media: Media) => (media.height ?? 0) > (media.width ?? 0);

export type Picture = { src: string; width: number; height: number; alt: string };

export async function picture(media: Media, size: number): Promise<Picture | undefined> {
  if (!media.filename || !media.width || !media.height || !media.mimeType?.startsWith("image/")) {
    return undefined;
  }
  const scale = Math.min(1, size / Math.max(media.width, media.height));
  const width = Math.round(media.width * scale);
  const height = Math.round(media.height * scale);
  const image = await getImage({ src: cmsFileUrl(media.filename), width, height, format: "webp" });
  return { src: image.src, width, height, alt: media.alt };
}

export function coverMedia(project: Project): Media | undefined {
  return (
    populated(project.cover) ??
    (project.gallery ?? []).map((m) => populated(m)).find(Boolean) ??
    populated(project.poster)
  );
}

export type Slide =
  | { type: "image"; thumb: Picture; full: Picture }
  | { type: "video"; src: string; mimeType?: string; poster?: string; alt: string; siteUrl?: string };

export async function projectSlides(project: Project): Promise<Slide[]> {
  if (project.showcase === "video") {
    const video = populated(project.video);
    const src = mediaUrl(video);
    if (!video || !src) return [];
    const poster = populated(project.poster);
    return [
      {
        type: "video",
        src,
        mimeType: video.mimeType ?? undefined,
        poster: poster && (await picture(poster, 1920))?.src,
        alt: video.alt,
        siteUrl: project.siteUrl ?? undefined,
      },
    ];
  }

  const slides = await Promise.all(
    (project.gallery ?? []).map(async (m) => {
      const media = populated(m);
      if (!media) return undefined;
      const [thumb, full] = await Promise.all([
        picture(media, isPortrait(media) ? 1400 : 1800),
        picture(media, 2600),
      ]);
      return thumb && full ? ({ type: "image", thumb, full } as const) : undefined;
    }),
  );
  return slides.filter((s) => s !== undefined);
}
