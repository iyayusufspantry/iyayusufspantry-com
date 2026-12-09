import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

// Import real profile screenshots captured with Computer Use or supplied by the user.
// This helper does not automate a browser or substitute website images.
const profiles = [
  { file: "aco-youtube.png", url: "https://www.youtube.com/@AcoDaily" },
  { file: "aco-tiktok.png", url: "https://www.tiktok.com/@acodaily" },
  { file: "aco-instagram.png", url: "https://www.instagram.com/acodailyrill/" },
  { file: "aco-facebook.png", url: "https://www.facebook.com/presidenofjomblo/" },
];
const input = process.argv[2];
if (!input) {
  console.log("Profile screenshots still needed. To import: node scripts/capture-social-portfolio.mjs <screenshot-directory>");
  for (const profile of profiles) console.log(`${profile.file}: ${profile.url}`);
} else {
  const source = path.resolve(input);
  const output = path.resolve("docs/assets/social-portfolio");
  const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  // Check all inputs before copying any asset.
  for (const profile of profiles) {
    const bytes = await readFile(path.join(source, profile.file));
    if (!bytes.subarray(0, 8).equals(pngSignature)) {
      throw new Error(`Expected a real PNG screenshot: ${profile.file}`);
    }
  }
  await mkdir(output, { recursive: true });
  for (const profile of profiles) {
    const from = path.join(source, profile.file);
    const to = path.join(output, profile.file);
    if (from !== to) await copyFile(from, to);
  }
  await writeFile(path.join(output, "aco-platform-import.json"), JSON.stringify({
    importedAt: new Date().toISOString(),
    note: "Import time is not the original capture time. Check the visible profiles before publication.",
    profiles,
  }, null, 2));
  console.log(`Imported ${profiles.length} platform screenshots into ${output}`);
}
