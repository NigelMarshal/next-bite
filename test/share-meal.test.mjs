// Shares a meal on the built app, the way a browser without JavaScript sends the form.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

const appDir = path.resolve(import.meta.dirname, "..");
let dataDir;
let server;
let baseUrl;

function freePort() {
  return new Promise((resolve) => {
    const probe = createServer().listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

before(async () => {
  assert.ok(
    existsSync(path.join(appDir, ".next", "BUILD_ID")),
    "Run `npm run build` first."
  );
  // The app keeps its data in the folder it is started from.
  dataDir = await mkdtemp(path.join(tmpdir(), "next-bite-"));
  const port = process.env.TEST_PORT ?? (await freePort());
  baseUrl = `http://localhost:${port}`;
  const next = path.join(appDir, "node_modules", "next", "dist", "bin", "next");
  server = spawn(process.execPath, [next, "start", appDir, "-p", port], {
    cwd: dataDir,
    stdio: ["ignore", "ignore", "inherit"],
  });
  for (let tries = 0; ; tries++) {
    try {
      await fetch(baseUrl);
      return;
    } catch (error) {
      if (tries === 100) throw error;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
});

after(async () => {
  if (server?.exitCode === null) {
    const stopped = new Promise((resolve) => server.once("exit", resolve));
    server.kill();
    await stopped;
  }
  if (dataDir) await rm(dataDir, { recursive: true });
});

async function sendMeal(title, photo, fileName) {
  const page = await (await fetch(`${baseUrl}/meals/share`)).text();
  const form = new FormData();
  // The hidden fields tell Next.js which action the form belongs to.
  for (const [input] of page.matchAll(/<input type="hidden"[^>]*>/g)) {
    const value = /value="([^"]*)"/.exec(input)?.[1] ?? "";
    form.set(
      /name="([^"]*)"/.exec(input)[1],
      value.replaceAll("&quot;", '"').replaceAll("&amp;", "&")
    );
  }
  form.set("name", "Test Cook");
  form.set("email", "cook@example.com");
  form.set("title", title);
  form.set("summary", "A meal from the test");
  form.set("instructions", "First line\nSecond line");
  form.set("image", new Blob([photo]), fileName);
  return fetch(`${baseUrl}/meals/share`, {
    method: "POST",
    headers: { Origin: baseUrl },
    body: form,
    redirect: "manual",
  });
}

async function assertPhoto(slug, expected) {
  const page = await (await fetch(`${baseUrl}/meals/${slug}`)).text();
  const [, src] = /url=(%2F(?:uploads|images)%2F[^&"]+)/.exec(page);
  const photo = await fetch(baseUrl + decodeURIComponent(src));
  assert.equal(photo.status, 200);
  assert.equal(photo.headers.get("content-type"), "image/jpeg");
  const bytes = Buffer.from(await photo.arrayBuffer());
  // Not deepEqual: it takes minutes to describe two different photos.
  assert.ok(bytes.equals(expected), `${slug} shows another photo`);
}

const readAsset = (name) => readFile(path.join(appDir, "assets", name));

test("a shared meal is in the list and shows its own photo", async () => {
  const pizza = await readAsset("pizza.jpg");
  const answer = await sendMeal("Test Pizza", pizza, "photo.jpg");
  assert.equal(answer.status, 303);

  const list = await (await fetch(`${baseUrl}/meals`)).text();
  assert.match(list, /href="\/meals\/test-pizza"/);

  await assertPhoto("test-pizza", pizza);
});

test("a second meal with the same title leaves the first one alone", async () => {
  const curry = await readAsset("curry.jpg");
  const salad = await readAsset("tomato-salad.jpg");
  await sendMeal("Same Title", curry, "photo.jpg");
  await sendMeal("Same Title", salad, "photo.jpg");

  await assertPhoto("same-title", curry);
  await assertPhoto("same-title-2", salad);
});

test("a photo above 1 MB is accepted", async () => {
  // The logo is 1.4 MB.
  const answer = await sendMeal("Large", await readAsset("logo.png"), "a.png");
  assert.equal(answer.status, 303);
});

test("a web page is refused as a photo, whatever its name", async () => {
  const page = Buffer.from("<!doctype html><script>alert(1)</script>");
  const answer = await sendMeal("Web Page", page, "photo.jpg");
  assert.match(await answer.text(), /must be a JPEG, PNG or WebP file/);
  assert.equal((await fetch(`${baseUrl}/meals/web-page`)).status, 404);
});
