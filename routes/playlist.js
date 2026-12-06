import { Router } from "express";
import { getPlaylistTracks } from "../services/youtube.js";

const router = Router();

router.get("/playlist", async (_req, res) => {
  try {
    const result = await getPlaylistTracks();
    res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    return res.json({
      success: true,
      count: result.tracks.length,
      cached: result.cached,
      data: result.tracks
    });
  } catch (error) {
    console.error("[Playlist API]", error.message);
    return res.status(error.statusCode || 502).json({
      success: false,
      message: error.publicMessage || "Không thể tải danh sách phát từ YouTube."
    });
  }
});

export default router;
