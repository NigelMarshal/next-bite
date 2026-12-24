import sql from "better-sqlite3";
import { sampleMeals } from "./sample-meals.mjs";

// Opens meals.db. If it is not there yet, it is made with the sample meals.
export function openDatabase() {
  const db = sql("meals.db");

  // "immediate", because the build opens the file from several processes at once.
  db.transaction(() => {
    const table = db
      .prepare("SELECT 1 FROM sqlite_master WHERE name = 'meals'")
      .get();
    if (table) return;

    db.exec(`
      CREATE TABLE meals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL,
        image TEXT NOT NULL,
        summary TEXT NOT NULL,
        instructions TEXT NOT NULL,
        creator TEXT NOT NULL,
        creator_email TEXT NOT NULL
      )
    `);
    const insert = db.prepare(`
      INSERT INTO meals
        (slug, title, summary, instructions, image, creator, creator_email)
      VALUES
        (@slug, @title, @summary, @instructions, @image, @creator, @creator_email)
    `);
    for (const meal of sampleMeals) insert.run(meal);
  }).immediate();

  return db;
}
