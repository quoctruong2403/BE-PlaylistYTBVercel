const API_BASE = "https://www.googleapis.com/youtube/v3/playlistItems";
const CACHE_TTL_MS = 5 * 60 * 1000;
const ACCENTS = ["#38bdf8", "#a78bfa", "#fbbf24", "#34d399"];

let cache = {
  expiresAt: 0,
  tracks: []
};

export async function getPlaylistTracks() {
  if (cache.expiresAt > Date.now() && cache.tracks.length) {
    return { tracks: cache.tracks, cached: true };
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  const playlistId = process.env.YOUTUBE_PLAYLIST_ID;

  if (!apiKey || !playlistId) {
    const error = new Error("YouTube API environment is not configured.");
    error.statusCode = 500;
    error.publicMessage = "Backend chưa được cấu hình YouTube API.";
    throw error;
  }

  const items = [];
  let pageToken = "";

  // Fetch all playlist pages (up to YouTube's available page tokens).
  do {
    const params = new URLSearchParams({
      part: "snippet,contentDetails",
      playlistId,
      maxResults: "50",
      key: apiKey
    });
    if (pageToken) params.set("pageToken", pageToken);

    const response = await fetch(`${API_BASE}?${params}`);
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error("[YouTube API]", payload?.error?.message || response.statusText);
      const error = new Error("YouTube API request failed.");
      error.statusCode = response.status === 403 ? 502 : response.status;
      error.publicMessage = response.status === 403
        ? "YouTube API từ chối yêu cầu. Hãy kiểm tra API Key, quota và quyền API."
        : "Không thể lấy playlist từ YouTube.";
      throw error;
    }

    items.push(...(payload.items || []));
    pageToken = payload.nextPageToken || "";
  } while (pageToken);

  const tracks = items
    .filter((item) => item.snippet?.resourceId?.videoId)
    .map((item, index) => ({
      id: item.snippet.resourceId.videoId,
      title: item.snippet.title || `Video ${index + 1}`,
      artist: item.snippet.videoOwnerChannelTitle || item.snippet.channelTitle || "YouTube",
      thumbnail:
        item.snippet.thumbnails?.medium?.url ||
        item.snippet.thumbnails?.default?.url ||
        "",
      accent: ACCENTS[index % ACCENTS.length],
      isYouTube: true
    }));

  cache = {
    tracks,
    expiresAt: Date.now() + CACHE_TTL_MS
  };

  return { tracks, cached: false };
}
