import sql from "better-sqlite3";
import slugify from "slugify";
import xss from "xss";
import { savePhoto } from "./uploads";

const db = sql("meals.db");

export async function getMeals() {
  await new Promise((resolve) => setTimeout(resolve, 2000));
  // throw new Error("Database connection failed");
  return db.prepare("SELECT * FROM meals").all();
}

export function getMealBySlug(slug) {
  return db.prepare("SELECT * FROM meals WHERE slug = ?").get(slug);
}

export async function saveMeal(meal, photo) {
  const slug = slugify(meal.title, { lower: true, strict: true });
  const image = await savePhoto(photo.bytes, photo.extension);

  const stmt = db.prepare(`
    INSERT INTO meals
      (slug, title, summary, instructions, image, creator, creator_email)
    VALUES
      (@slug, @title, @summary, @instructions, @image, @creator, @creator_email)
  `);

  stmt.run({ ...meal, slug, image, instructions: xss(meal.instructions) });
}
