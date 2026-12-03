// Changes ONLY the profile photo. Does not touch any other data (unlike seed.js, which wipes everything).
//  1. uploads the new photo to Cloudinary under a NEW name (so no old cached copy is served)
//  2. sets profile.avatarUrl in MongoDB to the new URL  -> live site updates immediately, no redeploy
//  3. updates the "/dk.jpeg" entry in seed/cloudinary-images.json (and the frontend copy) so a future seed keeps the new photo
// Usage (from the backend folder):  node scripts/updateAvatar.js "C:\path\to\new-photo.jpg"
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import Profile from "../models/Profile.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BACKEND_MAP = path.resolve(__dirname, "../seed/cloudinary-images.json");
const FRONTEND_MAP = path.resolve(__dirname, "../../frontend/src/cloudinaryImages.json");

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error('Give the path of the new photo, e.g.  node scripts/updateAvatar.js "C:\\Users\\you\\Downloads\\new-dk.jpg"');
  process.exit(1);
}

const publicId = `dk-${Date.now()}`; // new name every time = no stale CDN cache
const res = await cloudinary.uploader.upload(file, {
  folder: "portfolio",
  public_id: publicId,
  resource_type: "image",
});
const url = res.secure_url.replace("/upload/", "/upload/f_auto,q_auto/");
console.log("Uploaded to Cloudinary:", url);

await mongoose.connect(process.env.MONGODB_URI);
const db = await Profile.updateOne({}, { $set: { avatarUrl: url } });
console.log(db.matchedCount ? "avatarUrl updated in MongoDB ✅" : "No profile found ❌", db);
await mongoose.disconnect();

for (const mapFile of [BACKEND_MAP, FRONTEND_MAP]) {
  if (!fs.existsSync(mapFile)) continue;
  const map = JSON.parse(fs.readFileSync(mapFile, "utf8"));
  map["/dk.jpeg"] = url;
  fs.writeFileSync(mapFile, JSON.stringify(map, null, 2) + "\n");
  console.log("Updated", path.relative(process.cwd(), mapFile));
}
