import axios from "axios";



export const searchYoutube = async (req, res) => {
  try {
    const { q } = req.query;

    const response = await axios.get(
      "https://www.googleapis.com/youtube/v3/search",
      {
        params: {
          part: "snippet",
          q,
          maxResults: 6,
          type: "video",
          key: process.env.YOUTUBE_API_KEY,
        },
      }
    );

    const videos = response.data.items.map((v) => ({
      videoId: v.id.videoId,
      title: v.snippet.title,
      thumbnail: v.snippet.thumbnails.medium.url,
      channel: v.snippet.channelTitle,
    }));

    res.json(videos);
  } catch (error) {
    console.error("YouTube API error:", error.response?.data || error.message);
    res.status(500).json({ message: "YouTube API failed" });
  }
};

