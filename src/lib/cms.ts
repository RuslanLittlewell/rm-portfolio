import type { Category, Home, Media, Profile, Project } from "../../cms/src/payload-types";

export type { Category, Home, Media, Profile, Project };

const CMS_URL = (import.meta.env.CMS_URL ?? "http://localhost:3000").replace(/\/$/, "");

async function request(path: string): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${CMS_URL}${path}`);
  } catch (cause) {
    throw new Error(
      `Cannot reach Payload CMS at ${CMS_URL}. Start it with "npm run cms:dev" or set CMS_URL.`,
      { cause },
    );
  }
  if (!res.ok) throw new Error(`Payload CMS ${path} answered ${res.status} ${res.statusText}`);
  return res;
}

const cache = new Map<string, Promise<unknown>>();
function getJson<T>(path: string): Promise<T> {
  if (import.meta.env.DEV) return request(path).then((r) => r.json());
  if (!cache.has(path)) cache.set(path, request(path).then((r) => r.json()));
  return cache.get(path) as Promise<T>;
}

type List<T> = { docs: T[] };

export const getHome = () => getJson<Home>("/api/globals/home?depth=0");

export const getProfile = () => getJson<Profile>("/api/globals/profile?depth=1");

export const getCategories = () =>
  getJson<List<Category>>("/api/categories?sort=order&pagination=false&depth=0&joins=false").then(
    (r) => r.docs,
  );

export const getProjects = () =>
  getJson<List<Project>>("/api/projects?sort=order&pagination=false&depth=1").then((r) => r.docs);

export const getAllMedia = () =>
  getJson<List<Media>>("/api/media?pagination=false&depth=0").then((r) => r.docs);

export const fetchMediaFile = (filename: string) =>
  request(`/api/media/file/${encodeURIComponent(filename)}`);

const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export const withBase = (path: string) => base + path.replace(/^\//, "");

export function mediaUrl(media: number | Media | null | undefined): string | undefined {
  if (!media || typeof media === "number" || !media.filename) return undefined;
  if (import.meta.env.DEV) return cmsFileUrl(media.filename);
  return withBase(`cms-media/${media.filename}`);
}

export const cmsFileUrl = (filename: string) =>
  `${CMS_URL}/api/media/file/${encodeURIComponent(filename)}`;

export const populated = <T extends object>(value: number | T | null | undefined) =>
  value && typeof value === "object" ? value : undefined;

export const idOf = (value: number | { id: number }) =>
  typeof value === "number" ? value : value.id;
