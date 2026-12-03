// Updates ONLY profile.resumeUrl in MongoDB (does not touch any other data).
// Usage (from the backend folder):  node scripts/updateResume.js
import "dotenv/config";
import mongoose from "mongoose";
import Profile from "../models/Profile.js";

const NEW_URL =
  "https://drive.google.com/file/d/1KTVupzeURfmRPKaMglRmSNGd8VKGyD8X/view?usp=sharing";

await mongoose.connect(process.env.MONGODB_URI);
const res = await Profile.updateOne({}, { $set: { resumeUrl: NEW_URL } });
console.log(res.matchedCount ? "resumeUrl updated ✅" : "No profile found ❌", res);
await mongoose.disconnect();
