import xss from "xss";
import { openDatabase } from "./database.mjs";
import { uniqueSlug } from "./slug.mjs";
import { savePhoto } from "./uploads";

const db = openDatabase();

export async function getMeals() {
  return db.prepare("SELECT * FROM meals").all();
}

export function getMealBySlug(slug) {
  return db.prepare("SELECT * FROM meals WHERE slug = ?").get(slug);
}

export async function saveMeal(meal, photo) {
  const image = await savePhoto(photo.bytes, photo.extension);
  // No await from here on, or another meal could take the same slug.
  const slug = uniqueSlug(meal.title, getMealBySlug);

  const stmt = db.prepare(`
    INSERT INTO meals
      (slug, title, summary, instructions, image, creator, creator_email)
    VALUES
      (@slug, @title, @summary, @instructions, @image, @creator, @creator_email)
  `);

  stmt.run({ ...meal, slug, image, instructions: xss(meal.instructions) });
}
