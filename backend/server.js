const express = require('express');
const hitomiAPI = require('node-hitomi');
const { generateSnowflakeId } = require('fast-snowflake-id');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8001;
const HOST = process.env.HOST || '0.0.0.0';

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGINS || '*',
  credentials: true
}));
app.use(express.json());

// Root endpoint
app.get('/api', (req, res) => {
  res.json({ message: 'DEX API Server' });
});

// Search galleries - using getGalleryIds with tag search
app.get('/api/search', async (req, res) => {
  try {
    const query = req.query.q || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;

    if (!query) {
      res.json({ galleries: [], total: 0, page, limit });
      return;
    }

    // Get gallery IDs based on tag/search
    const galleryIds = await hitomiAPI.getGalleryIds({
      tag: query.toLowerCase(),
      language: 'english'
    });

    // Paginate results
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedIds = galleryIds.slice(startIndex, endIndex);

    // Fetch gallery details for each ID
    const galleries = await Promise.all(
      paginatedIds.map(async (id) => {
        try {
          const gallery = await hitomiAPI.getGallery(id);
          const title = typeof gallery.title === 'object' 
            ? (gallery.title.display || gallery.title.japanese || 'Untitled')
            : (gallery.title || 'Untitled');
          return {
            id: id,
            title: title,
            type: gallery.type || 'manga',
            language: gallery.language || 'english',
            tags: gallery.tags || [],
            artists: gallery.artists || [],
            series: gallery.series || [],
            characters: gallery.characters || [],
            thumbnail: `https://tn.hitomi.la/smalltn/${id}.jpg`,
            pageCount: gallery.files?.length || 0
          };
        } catch (error) {
          console.error(`Error fetching gallery ${id}:`, error.message);
          return null;
        }
      })
    );

    // Filter out null results
    const validGalleries = galleries.filter(g => g !== null);

    res.json({
      galleries: validGalleries,
      total: galleryIds.length,
      page,
      limit,
      hasMore: endIndex < galleryIds.length
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed', message: error.message });
  }
});

// Get gallery by ID
app.get('/api/gallery/:id', async (req, res) => {
  try {
    const galleryId = parseInt(req.params.id);
    
    // Get gallery info from Hitomi
    const gallery = await hitomiAPI.getGallery(galleryId);
    
    if (!gallery) {
      res.status(404).json({ error: 'Gallery not found' });
      return;
    }

    const imageResolver = new hitomiAPI.ImageUriResolver();
    
    const images = (gallery.files || []).map((file, index) => ({
      id: generateSnowflakeId(),
      page: index + 1,
      url: imageResolver.resolve(file),
      width: file.width,
      height: file.height,
      thumbnail: `https://tn.hitomi.la/smallbigtn/${file.hash}.jpg`
    }));

    const title = typeof gallery.title === 'object' 
      ? (gallery.title.display || gallery.title.japanese || 'Untitled')
      : (gallery.title || 'Untitled');

    const response = {
      id: galleryId,
      title: title,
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

    res.json(response);
  } catch (error) {
    console.error('Gallery fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch gallery', message: error.message });
  }
});

// Get trending/popular galleries
app.get('/api/trending', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const language = req.query.language || 'english';

    // Get latest gallery IDs for language
    const galleryIds = await hitomiAPI.getGalleryIds({
      language: language,
      type: 'all'
    });

    // Get most recent galleries
    const recentIds = galleryIds.slice(0, 100); // Get top 100 recent
    
    // Paginate
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedIds = recentIds.slice(startIndex, endIndex);

    // Fetch gallery details
    const galleries = await Promise.all(
      paginatedIds.map(async (id) => {
        try {
          const gallery = await hitomiAPI.getGallery(id);
          const title = typeof gallery.title === 'object' 
            ? (gallery.title.display || gallery.title.japanese || 'Untitled')
            : (gallery.title || 'Untitled');
          return {
            id: id,
            title: title,
            type: gallery.type || 'manga',
            language: gallery.language || language,
            tags: gallery.tags || [],
            artists: gallery.artists || [],
            thumbnail: `https://tn.hitomi.la/smalltn/${id}.jpg`,
            pageCount: gallery.files?.length || 0
          };
        } catch (error) {
          console.error(`Error fetching gallery ${id}:`, error.message);
          return null;
        }
      })
    );

    const validGalleries = galleries.filter(g => g !== null);

    res.json({
      galleries: validGalleries,
      page,
      limit,
      hasMore: endIndex < recentIds.length
    });
  } catch (error) {
    console.error('Trending fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch trending', message: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.listen(PORT, HOST, () => {
  console.log(`🚀 DEX API Server running on http://${HOST}:${PORT}`);
  console.log(`📚 Using node-hitomi v${require('node-hitomi/package.json').version}`);
});
