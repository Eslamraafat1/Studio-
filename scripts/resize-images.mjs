// Makes small WebP copies of the pictures in public/images -> public/resized/images/**/<name>-<width>.webp + the list the image loader reads.
// Run `node scripts/resize-images.mjs` after adding or changing a picture; a picture that is not in the list is served as it is.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const WIDTHS = [640, 1200, 1920];
const LIST = "src/lib/resized.json";

const files = fs.readdirSync("public/images", { recursive: true }).map(String).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
const list = {};
const queue = [...files];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      const full = path.join("public/images", file);
      const { width } = await sharp(full).metadata();
      const widths = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS.at(-1))])];
      const out = path.join("public/resized/images", file).replace(/\.\w+$/, "");
      fs.mkdirSync(path.dirname(out), { recursive: true });
      for (const w of widths) await sharp(full).resize({ width: w }).webp({ quality: 74 }).toFile(`${out}-${w}.webp`);
      list["/images/" + file] = widths;
    }
  }),
);
fs.writeFileSync(LIST, "{\n" + files.map((f) => `  ${JSON.stringify("/images/" + f)}: ${JSON.stringify(list["/images/" + f])}`).join(",\n") + "\n}\n");
console.log(files.length, "pictures");
