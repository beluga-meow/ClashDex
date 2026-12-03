// Links dropped-in images to data entries by exact filename: <id>.webp
// Scenery thumbs may also use <id>-icon.webp. Run: node tools/link-art.mjs [--dry]
import fs from "node:fs";
const dry = process.argv.includes("--dry");
const sets = [
  { file: "assets/data/skins.json",     key: "skins",     dir: "assets/skins",              fields: ["art", "thumb"] },
  { file: "assets/data/sceneries.json", key: "sceneries", dir: "assets/sceneries",          fields: ["art", "thumb"] },
  { file: "assets/data/pets.json",      key: "pets",      dir: "assets/pets",               fields: ["art"] },
  { file: "assets/data/equipment.json", key: "equipment", dir: "assets/coc/hero-equipment", fields: ["art"] },
];
let total = 0;
for (const s of sets) {
  if (!fs.existsSync(s.dir)) continue;
  const json = JSON.parse(fs.readFileSync(s.file, "utf8"));
  let n = 0;
  for (const item of json[s.key]) {
    if (item[s.fields[0]]) continue;               // already has art: never overwrite
    const main = `${s.dir}/${item.id}.webp`;
    if (!fs.existsSync(main)) continue;
    const icon = `${s.dir}/${item.id}-icon.webp`;
    item.art = "./" + main;
    if (s.fields.includes("thumb")) item.thumb = "./" + (fs.existsSync(icon) ? icon : main);
    item.artMissing = false;
    n++; console.log(`linked ${s.key}/${item.id}`);
  }
  if (n && !dry) fs.writeFileSync(s.file, JSON.stringify(json, null, 2) + "\n");
  total += n;
}
console.log(`${total} entr${total === 1 ? "y" : "ies"} ${dry ? "would be " : ""}linked.`);
