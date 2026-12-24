"use server";

import { saveMeal } from "@/lib/meals";
import { photoExtension } from "@/lib/photo.mjs";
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

  const photo = formData.get("image");
  if (!photo?.size) return { message: "Please pick an image." };
  const bytes = new Uint8Array(await photo.arrayBuffer());
  const extension = photoExtension(bytes);
  if (!extension) {
    return { message: "The image must be a JPEG, PNG or WebP file." };
  }

  await saveMeal(meal, { bytes, extension });
  revalidatePath("/meals");
  redirect("/meals");
}
