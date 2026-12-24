import slugify from "slugify";

// `isTaken` tells if a meal has this slug already.
export function uniqueSlug(title, isTaken) {
  // A title without Latin letters or digits leaves nothing.
  const base = slugify(title, { lower: true, strict: true }) || "meal";
  // /meals/share is the form.
  const isFree = (slug) => slug !== "share" && !isTaken(slug);

  let slug = base;
  for (let n = 2; !isFree(slug); n++) slug = `${base}-${n}`;
  return slug;
}
