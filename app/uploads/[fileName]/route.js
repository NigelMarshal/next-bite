import { readPhoto } from "@/lib/uploads";

export async function GET(request, { params }) {
  const { fileName } = await params;
  const photo = await readPhoto(fileName);
  if (!photo) return new Response("Not found", { status: 404 });

  return new Response(photo.bytes, {
    headers: {
      "Content-Type": photo.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
