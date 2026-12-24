import assert from "node:assert/strict";
import { test } from "node:test";
import { uniqueSlug } from "../lib/slug.mjs";

const slugWith = (title, taken = []) =>
  uniqueSlug(title, (slug) => taken.includes(slug));

test("a title becomes a readable slug", () => {
  assert.equal(slugWith("Juicy Cheese Burger!"), "juicy-cheese-burger");
  assert.equal(slugWith("Crème brûlée"), "creme-brulee");
});

test("a second meal with the same title gets a number", () => {
  assert.equal(slugWith("Burger", ["burger"]), "burger-2");
  assert.equal(slugWith("Burger", ["burger", "burger-2"]), "burger-3");
});

test("a title without Latin letters still gets a slug", () => {
  assert.equal(slugWith("親子丼"), "meal");
  assert.equal(slugWith("味噌汁", ["meal"]), "meal-2");
});

test("no meal takes the address of the form", () => {
  assert.equal(slugWith("Share"), "share-2");
});
