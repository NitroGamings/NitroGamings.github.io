import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import gplay from 'google-play-scraper';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'src', 'data');
const APPS_PATH = path.join(DATA_DIR, 'apps.json');
const YOUTUBE_PATH = path.join(DATA_DIR, 'youtube.json');

const DEVELOPER_ID = 'Nitro Gaming';
const DEVELOPER_URL = 'https://play.google.com/store/apps/developer?id=Nitro+Gaming';
const YOUTUBE_CHANNEL_ID = 'UCRU9cGwDacxRKegdMCMWT5g';
const YOUTUBE_HANDLE = '@onlyNITRO';
const YOUTUBE_URL = 'https://www.youtube.com/@onlyNITRO';

function readJsonSafe(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch (err) {
    console.warn(`Warning: failed to read ${filePath}: ${err.message}`);
  }
  return null;
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function formatSubscriberText(count) {
  if (!Number.isFinite(count) || count <= 0) return null;
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(2).replace(/\.00$/, '')}K`;
  return String(count);
}

function decodeHtmlEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

async function syncPlayStoreApps() {
  console.log(`Syncing Google Play apps for developer "${DEVELOPER_ID}"...`);
  const existing = readJsonSafe(APPS_PATH);

  try {
    const [inApps, usApps] = await Promise.all([
      gplay.developer({ devId: DEVELOPER_ID, lang: 'en', country: 'in', num: 60, fullDetail: true }),
      gplay.developer({ devId: DEVELOPER_ID, lang: 'en', country: 'us', num: 60, fullDetail: true }).catch(() => []),
    ]);

    const appMap = new Map();
    for (const app of [...inApps, ...usApps]) {
      if (app?.appId && !appMap.has(app.appId)) {
        appMap.set(app.appId, app);
      }
    }
    const rawApps = Array.from(appMap.values());

    if (rawApps.length === 0) {
      throw new Error('Scraper returned 0 apps');
    }

    const apps = rawApps.map((app) => {
      const genreId = app.genreId || '';
      const genre = decodeHtmlEntities(app.genre || 'App');
      const isGame = genreId.startsWith('GAME_') || /game/i.test(genre);
      const rawSummary = app.summary || (app.description ? app.description.split('\n')[0].slice(0, 140) : '');

      return {
        appId: app.appId,
        title: decodeHtmlEntities(app.title),
        summary: decodeHtmlEntities(rawSummary),
        icon: app.icon,
        url: `https://play.google.com/store/apps/details?id=${app.appId}`,
        genre,
        category: isGame ? 'Game' : 'App',
        scoreText: app.scoreText || null,
        installs: app.installs || null,
        status: 'Live on Google Play',
      };
    });

    const payload = {
      lastUpdated: new Date().toISOString(),
      developerId: DEVELOPER_ID,
      developerUrl: DEVELOPER_URL,
      apps,
    };

    writeJson(APPS_PATH, payload);
    console.log(`Synced ${apps.length} live Play Store apps to src/data/apps.json.`);
  } catch (err) {
    console.error(`Play Store sync failed: ${err.message}`);
    if (existing && Array.isArray(existing.apps) && existing.apps.length > 0) {
      console.warn(`Preserving existing src/data/apps.json (${existing.apps.length} apps).`);
    } else {
      throw err;
    }
  }
}

async function fetchYouTubeViaApi(apiKey) {
  const endpoint =
    `https://www.googleapis.com/youtube/v3/channels` +
    `?part=statistics,snippet&id=${YOUTUBE_CHANNEL_ID}&key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint);
  if (!res.ok) {
    throw new Error(`YouTube Data API HTTP ${res.status}`);
  }
  const data = await res.json();
  const item = data?.items?.[0];
  if (!item?.statistics) {
    throw new Error('YouTube Data API returned no channel statistics');
  }

  const subscriberCount = Number(item.statistics.subscriberCount) || null;
  const viewCount = Number(item.statistics.viewCount) || null;
  const videoCount = Number(item.statistics.videoCount) || null;

  return {
    channelName: item.snippet?.title || 'Nitro',
    channelId: YOUTUBE_CHANNEL_ID,
    handle: YOUTUBE_HANDLE,
    url: YOUTUBE_URL,
    subscriberCount,
    subscriberText: formatSubscriberText(subscriberCount),
    viewCount,
    videoCount,
    source: 'youtube-data-api-v3',
    lastUpdated: new Date().toISOString(),
  };
}

async function fetchYouTubePublicFallback() {
  const res = await fetch(YOUTUBE_URL, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  });
  if (!res.ok) {
    throw new Error(`YouTube public page HTTP ${res.status}`);
  }
  const html = await res.text();

  const subMatch =
    html.match(/"subscriberCountText":\{"simpleText":"([^"]+)"\}/) ||
    html.match(/"content":"(\d+(?:\.\d+)?[KM]?)\s+subscribers"/i);
  const videoMatch =
    html.match(/"videosCountText":\{"runs":\[\{"text":"([\d,]+)"\}/) ||
    html.match(/"content":"([\d,]+)\s+videos"/i);

  const subscriberText = subMatch ? subMatch[1].replace(/\s*subscribers?/i, '').trim() : null;
  const videoCount = videoMatch ? Number(videoMatch[1].replace(/,/g, '')) : null;

  if (!subscriberText && !videoCount) {
    throw new Error('Could not parse YouTube public metadata');
  }

  return {
    channelName: 'Nitro',
    channelId: YOUTUBE_CHANNEL_ID,
    handle: YOUTUBE_HANDLE,
    url: YOUTUBE_URL,
    subscriberText,
    videoCount,
    source: 'youtube-public-page',
    lastUpdated: new Date().toISOString(),
  };
}

async function fetchYouTubeLatestVideo() {
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
  const res = await fetch(rssUrl);
  if (!res.ok) {
    throw new Error(`YouTube RSS HTTP ${res.status}`);
  }
  const xml = await res.text();
  const match = xml.match(
    /<entry>[\s\S]*?<yt:videoId>(.*?)<\/yt:videoId>[\s\S]*?<title>(.*?)<\/title>[\s\S]*?<published>(.*?)<\/published>/
  );
  if (!match) return null;

  const videoId = match[1].trim();
  const title = decodeHtmlEntities(match[2].trim());
  const published = match[3].trim();
  return {
    videoId,
    title,
    url: `https://www.youtube.com/watch?v=${videoId}`,
    published,
  };
}

async function syncYouTubeStats() {
  console.log(`Syncing YouTube stats for channel "Nitro" (${YOUTUBE_CHANNEL_ID})...`);
  const existing = readJsonSafe(YOUTUBE_PATH);
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();

  let latestVideo = existing?.latestVideo || null;
  try {
    const rssVideo = await fetchYouTubeLatestVideo();
    if (rssVideo?.videoId) latestVideo = rssVideo;
  } catch (err) {
    console.warn(`YouTube RSS fetch skipped: ${err.message}`);
  }

  try {
    let stats;
    if (apiKey) {
      stats = await fetchYouTubeViaApi(apiKey);
    } else {
      stats = await fetchYouTubePublicFallback();
    }

    const merged = {
      ...(existing || {}),
      ...Object.fromEntries(Object.entries(stats).filter(([, v]) => v !== null && v !== undefined)),
      ...(latestVideo ? { latestVideo } : {}),
      lastUpdated: new Date().toISOString(),
    };

    writeJson(YOUTUBE_PATH, merged);
    console.log(
      `Synced YouTube stats (${merged.subscriberCount ?? merged.subscriberText} subscribers) to src/data/youtube.json.`
    );
  } catch (err) {
    console.error(`YouTube sync failed: ${err.message}`);
    if (existing) {
      if (latestVideo && latestVideo.videoId !== existing.latestVideo?.videoId) {
        writeJson(YOUTUBE_PATH, { ...existing, latestVideo, lastUpdated: new Date().toISOString() });
      }
      console.warn('Preserving existing src/data/youtube.json.');
    } else {
      throw err;
    }
  }
}

async function main() {
  await syncPlayStoreApps();
  await syncYouTubeStats();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
