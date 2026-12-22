import { composers, soloists, orchestras, conductors } from "./_catalogData.js";

export default function handler(req, res) {
  const apiConfigured = Boolean(process.env.YOUTUBE_API_KEY && process.env.YOUTUBE_API_KEY.trim());
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).json({
    apiConfigured,
    mode: "vercel-serverless",
    composers,
    soloists,
    orchestras,
    conductors
  });
}
