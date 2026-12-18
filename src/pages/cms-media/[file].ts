import type { APIRoute, GetStaticPaths } from "astro";
import { fetchMediaFile, getAllMedia } from "../../lib/cms";

export const getStaticPaths = (async () => {
  const media = await getAllMedia();
  return media
    .filter((m) => m.filename && !m.mimeType?.startsWith("image/"))
    .map((m) => ({ params: { file: m.filename! } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) => {
  const res = await fetchMediaFile(params.file!);
  return new Response(await res.arrayBuffer(), {
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/octet-stream" },
  });
};
