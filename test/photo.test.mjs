import assert from "node:assert/strict";
import { test } from "node:test";
import { photoExtension } from "../lib/photo.mjs";

const bytes = (text) => Uint8Array.from(Buffer.from(text, "latin1"));

test("the first bytes decide the file type", () => {
  assert.equal(photoExtension(bytes("\xff\xd8\xff\xe0 rest")), "jpg");
  assert.equal(photoExtension(bytes("\x89PNG\r\n\x1a\n rest")), "png");
  assert.equal(photoExtension(bytes("RIFF\x24\x00\x00\x00WEBPVP8 ")), "webp");
});

test("anything else is no photo", () => {
  assert.equal(photoExtension(bytes("<!doctype html><p>hello")), null);
  assert.equal(photoExtension(bytes("<svg xmlns='x'>")), null);
  assert.equal(photoExtension(bytes("GIF89a rest of it")), null);
  assert.equal(photoExtension(bytes("RIFF\x24\x00\x00\x00WAVEfmt ")), null);
  assert.equal(photoExtension(bytes("")), null);
});
