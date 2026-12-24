"use client";
import { useRef, useState } from "react";
import classes from "./image-picker.module.css";
import Image from "next/image";
import { MAX_PHOTO_BYTES, MAX_PHOTO_MB } from "@/lib/photo.mjs";

export default function ImagePicker({ label, name }) {
  const [pickedImage, setPickedImage] = useState(null);
  const imageInput = useRef();

  function handleImagePick() {
    imageInput.current.click();
  }

  function handleImageChange(event) {
    const file = event.target.files[0];
    const tooLarge = file?.size > MAX_PHOTO_BYTES;
    // The browser shows this text and does not send the form.
    event.target.setCustomValidity(
      tooLarge ? `The image can be ${MAX_PHOTO_MB} MB at most.` : ""
    );
    if (tooLarge) event.target.reportValidity();
    if (!file) {
      setPickedImage(null);
      return;
    }

    const fileReader = new FileReader();
    fileReader.readAsDataURL(file);
    fileReader.onload = () => {
      fileReader.result && setPickedImage(fileReader.result);
    };
  }

  return (
    <div className={classes.picker}>
      <label htmlFor={name}>{label}</label>
      <div className={classes.controls}>
        <div className={classes.preview}>
          {!pickedImage && <p>No image picked yet.</p>}
          {pickedImage && (
            <Image src={pickedImage} alt="User selected image" fill />
          )}
        </div>
        <input
          className={classes.input}
          type="file"
          id={name}
          accept="image/png, image/jpeg, image/webp"
          name={name}
          ref={imageInput}
          onChange={handleImageChange}
          // The button below opens the same dialog.
          tabIndex={-1}
          required
        />
        <button
          className={classes.button}
          type="button"
          onClick={handleImagePick}
        >
          Pick an Image
        </button>
      </div>
    </div>
  );
}
