import app from "./app.js";

const PORT = Number(process.env.PORT) || 8000;

if (!process.env.YOUTUBE_API_KEY || !process.env.YOUTUBE_PLAYLIST_ID) {
  console.error("Missing YOUTUBE_API_KEY or YOUTUBE_PLAYLIST_ID in environment.");
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`Backend is running at http://localhost:${PORT}`);
});