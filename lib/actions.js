"use server";

import { saveMeal } from "@/lib/meals";
import { MAX_PHOTO_BYTES, MAX_PHOTO_MB, photoExtension } from "@/lib/photo.mjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function shareMeal(prevState, formData) {
  const meal = {
    title: formData.get("title")?.toString().trim(),
    summary: formData.get("summary")?.toString().trim(),
    instructions: formData.get("instructions")?.toString() ?? "",
    creator: formData.get("name")?.toString().trim(),
    creator_email: formData.get("email")?.toString().trim(),
  };

  if (!meal.title || !meal.summary || !meal.creator || !meal.creator_email) {
    return { message: "Please fill in all fields correctly!" };
  }

  // The local part has no "?", because that would add fields to the mail link.
  if (!/^[^\s@?]+@[^\s@?]+$/.test(meal.creator_email)) {
    return { message: "Please enter a valid email address." };
  }

  const photo = formData.get("image");
  if (!photo?.size) return { message: "Please pick an image." };
  if (photo.size > MAX_PHOTO_BYTES) {
    return { message: `The image can be ${MAX_PHOTO_MB} MB at most.` };
  }
  const bytes = new Uint8Array(await photo.arrayBuffer());
  const extension = photoExtension(bytes);
  if (!extension) {
    return { message: "The image must be a JPEG, PNG or WebP file." };
  }

  try {
    await saveMeal(meal, { bytes, extension });
  } catch (error) {
    console.error(error);
    return { message: "Your meal could not be saved. Please try again." };
  }
  revalidatePath("/meals");
  redirect("/meals");
}
