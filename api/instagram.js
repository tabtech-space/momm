// Instagram feed proxy (auto-updating, Option 3) — Vercel serverless function.
//
// One-time setup (~10 min, no app review needed for your OWN account):
// 1. Switch the Instagram account to Creator or Business
//    (Settings -> Account type and tools).
// 2. developers.facebook.com -> Create app -> add the
//    "Instagram API with Instagram Login" use case.
// 3. App dashboard -> Instagram -> API setup with Instagram login ->
//    generate an access token for your own IG account.
// 4. Exchange that short-lived token for a 60-day one:
//      GET https://graph.instagram.com/access_token?grant_type=ig_exchange_token
//          &client_secret=<APP_SECRET>&access_token=<SHORT_LIVED_TOKEN>
// 5. In Vercel (Project Settings -> Environment Variables) set
//      INSTAGRAM_ACCESS_TOKEN = <long-lived token>
//    then redeploy. NEVER commit the token (.env.local is gitignored for local dev).
//
// Before its 60-day expiry, refresh via grant_type=ig_refresh_token.
// Until the env var is set this returns 501 and the site keeps its static
// placeholder marquee items — nothing breaks.

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    res.statusCode = 501;
    res.end(JSON.stringify({ error: 'not_configured' }));
    return;
  }

  try {
    const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
    const url =
      'https://graph.instagram.com/me/media?fields=' +
      encodeURIComponent(fields) +
      '&limit=12&access_token=' +
      encodeURIComponent(token);

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || !Array.isArray(data.data)) {
      const message =
        (data.error && data.error.message) || 'Instagram API request failed';
      throw new Error(message);
    }

    const items = data.data
      .map(function (media) {
        const isVideo = media.media_type === 'VIDEO' || media.media_type === 'REEL';
        return {
          id: media.id,
          type: media.media_type,
          image: media.thumbnail_url || media.media_url,
          video: isVideo ? media.media_url : null,
          permalink: media.permalink,
          caption: media.caption || '',
          timestamp: media.timestamp || null,
        };
      })
      .filter(function (item) {
        return item.image && item.permalink;
      });

    // Cache at the edge for 1 hour so we don't hammer the Graph API.
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.statusCode = 200;
    res.end(JSON.stringify({ items: items }));
  } catch (error) {
    res.statusCode = 502;
    res.end(JSON.stringify({ error: 'fetch_failed', message: error.message }));
  }
};
