
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  const { code, error, state } = req.query;

  if (error) {
    return res.status(400).json({
      success: false,
      message: "Google authorization was cancelled or denied"
    });
  }

  if (!code || !state) {
    return res.status(400).json({
      success: false,
      message: "Missing authorization code or state"
    });
  }

  // OAuth state validation will be connected
  // to the Google login-start API in the next step.
  const expectedState = req.cookies?.google_oauth_state;

  if (!expectedState || state !== expectedState) {
    return res.status(403).json({
      success: false,
      message: "Invalid OAuth state. Please try again."
    });
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    return res.status(500).json({
      success: false,
      message: "Google OAuth environment variables are missing"
    });
  }

  try {
    const response = await fetch(
      "https://oauth2.googleapis.com/token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code"
        })
      }
    );

    const tokens = await response.json();

    if (!response.ok) {
      return res.status(400).json({
        success: false,
        message: "Google token exchange failed"
      });
    }

    // Do not expose tokens in the browser.
    // Secure token storage will be implemented next.
    return res.status(200).json({
      success: true,
      message: "Google authorization successful",
      refreshTokenReceived: Boolean(tokens.refresh_token)
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Google connection failed"
    });
  }
}
