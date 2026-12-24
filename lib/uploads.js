import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { PHOTO_CONTENT_TYPES } from "./photo.mjs";

// Not in `public`: Next.js only serves the files that were there when it started.
const uploadsDir = path.join(process.cwd(), "uploads");

export async function savePhoto(bytes, extension) {
  const fileName = `${randomUUID()}.${extension}`;
  await fs.mkdir(uploadsDir, { recursive: true });
  await fs.writeFile(path.join(uploadsDir, fileName), bytes);
  return `/uploads/${fileName}`;
}

export async function readPhoto(fileName) {
  const extension = /^[0-9a-f-]{36}\.(jpg|png|webp)$/.exec(fileName)?.[1];
  if (!extension) return null;
  try {
    const bytes = await fs.readFile(path.join(uploadsDir, fileName));
    return { bytes, contentType: PHOTO_CONTENT_TYPES[extension] };
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}
