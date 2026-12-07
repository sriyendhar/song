

export default async function handler(req, res) {
  // Allow GET requests only
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    return res.status(200).json({
      success: true,
      message: "Sri Music API is working",
      songs: []
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
}
