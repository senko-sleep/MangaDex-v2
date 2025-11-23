const { createApp } = require('miyako');
const Hitomi = require('node-hitomi');
const { generateSnowflakeId } = require('fast-snowflake-id');
const cors = require('cors');
require('dotenv').config();

const app = createApp();
const hitomi = new Hitomi();

// Enable CORS
app.use(cors({
  origin: process.env.CORS_ORIGINS || '*',
  credentials: true
}));

// Parse JSON bodies
app.use((ctx, next) => {
  if (ctx.req.headers['content-type'] === 'application/json') {
    let body = '';
    ctx.req.on('data', chunk => body += chunk);
    ctx.req.on('end', () => {
      try {
        ctx.body = JSON.parse(body);
      } catch (e) {
        ctx.body = {};
      }
      next();
    });
  } else {
    next();
  }
});

// Root endpoint
app.get('/api', (ctx) => {
  ctx.json({ message: 'DEX API Server' });
});

// Search galleries
app.get('/api/search', async (ctx) => {
  try {
    const query = ctx.query.q || '';
    const page = parseInt(ctx.query.page) || 1;
    const limit = parseInt(ctx.query.limit) || 25;

    if (!query) {
      ctx.json({ galleries: [], total: 0, page, limit });
      return;
    }

    // Search using node-hitomi
    const results = await hitomi.search(query, {
      limit: limit,
      offset: (page - 1) * limit
    });

    const galleries = results.map(item => ({
      id: item.id || generateSnowflakeId(),
      title: item.title || item.name || 'Untitled',
      type: item.type || 'manga',
      language: item.language || 'english',
      tags: item.tags || [],
      artists: item.artists || [],
      series: item.series || [],
      characters: item.characters || [],
      thumbnail: item.thumbnail || `https://tn.hitomi.la/smalltn/${item.id}.jpg`,
      pageCount: item.files?.length || 0
    }));

    ctx.json({
      galleries,
      total: results.length,
      page,
      limit,
      hasMore: results.length === limit
    });
  } catch (error) {
    console.error('Search error:', error);
    ctx.status = 500;
    ctx.json({ error: 'Search failed', message: error.message });
  }
});

// Get gallery by ID
app.get('/api/gallery/:id', async (ctx) => {
  try {
    const galleryId = ctx.params.id;
    
    // Get gallery info from Hitomi
    const gallery = await hitomi.getGallery(galleryId);
    
    if (!gallery) {
      ctx.status = 404;
      ctx.json({ error: 'Gallery not found' });
      return;
    }

    const images = gallery.files?.map((file, index) => ({
      id: generateSnowflakeId(),
      page: index + 1,
      url: file.url || `https://a.hitomi.la/images/${file.hash}.${file.haswebp ? 'webp' : 'jpg'}`,
      width: file.width,
      height: file.height,
      thumbnail: `https://tn.hitomi.la/smallbigtn/${file.hash}.jpg`
    })) || [];

    const response = {
      id: gallery.id || galleryId,
      title: gallery.title || gallery.name || 'Untitled',
      type: gallery.type || 'manga',
      language: gallery.language || 'english',
      tags: gallery.tags || [],
      artists: gallery.artists || [],
      series: gallery.series || [],
      characters: gallery.characters || [],
      images,
      pageCount: images.length,
      publishedAt: gallery.date || new Date().toISOString()
    };

    ctx.json(response);
  } catch (error) {
    console.error('Gallery fetch error:', error);
    ctx.status = 500;
    ctx.json({ error: 'Failed to fetch gallery', message: error.message });
  }
});

// Get trending/popular galleries
app.get('/api/trending', async (ctx) => {
  try {
    const page = parseInt(ctx.query.page) || 1;
    const limit = parseInt(ctx.query.limit) || 20;
    const language = ctx.query.language || 'english';

    // Get index data
    const galleries = await hitomi.getIndex({
      language: language,
      limit: limit,
      offset: (page - 1) * limit
    });

    const response = galleries.map(item => ({
      id: item.id || generateSnowflakeId(),
      title: item.title || item.name || 'Untitled',
      type: item.type || 'manga',
      language: item.language || language,
      tags: item.tags || [],
      artists: item.artists || [],
      thumbnail: item.thumbnail || `https://tn.hitomi.la/smalltn/${item.id}.jpg`,
      pageCount: item.files?.length || 0
    }));

    ctx.json({
      galleries: response,
      page,
      limit,
      hasMore: response.length === limit
    });
  } catch (error) {
    console.error('Trending fetch error:', error);
    ctx.status = 500;
    ctx.json({ error: 'Failed to fetch trending', message: error.message });
  }
});

// Health check
app.get('/api/health', (ctx) => {
  ctx.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 8001;
const HOST = process.env.HOST || '0.0.0.0';

app.listen(PORT, HOST, () => {
  console.log(`🚀 DEX API Server running on http://${HOST}:${PORT}`);
});
