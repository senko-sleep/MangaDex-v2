import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, Search as SearchIcon, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

interface Gallery {
  id: string;
  title: string;
  type: string;
  thumbnail: string;
  pageCount: number;
  tags?: string[];
  artists?: string[];
}

const Home: React.FC = () => {
  const [trending, setTrending] = useState<Gallery[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrending();
  }, []);

  const fetchTrending = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/trending`, {
        params: { limit: 12 }
      });
      setTrending(response.data.galleries || []);
    } catch (error) {
      console.error('Failed to fetch trending:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-gray-900 rounded-lg flex items-center justify-center group-hover:bg-gray-800 transition-colors">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                DEX
              </span>
            </Link>
            <div className="flex items-center space-x-4">
              <Link to="/search">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                  data-testid="browse-link"
                >
                  <SearchIcon className="w-4 h-4 mr-2" />
                  Browse
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center animate-fadeIn">
          <h1 
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 mb-6"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            data-testid="hero-title"
          >
            Discover & Read
          </h1>
          <p className="text-base sm:text-lg text-gray-600 mb-12 max-w-2xl mx-auto">
            A modern platform for browsing and reading your favorite content. Clean, fast, and intuitive.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="relative">
              <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search for content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-6 text-base border-2 border-gray-200 rounded-xl focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition-all"
                data-testid="search-input"
              />
              <Button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gray-900 hover:bg-gray-800 text-white px-6 rounded-lg transition-colors"
                data-testid="search-button"
              >
                Search
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* Trending Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-6 h-6 text-gray-900" />
              <h2 
                className="text-2xl sm:text-3xl font-bold text-gray-900"
                style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                data-testid="trending-title"
              >
                Trending Now
              </h2>
            </div>
            <Link to="/search">
              <Button 
                variant="outline" 
                className="border-gray-300 hover:border-gray-900 hover:bg-gray-900 hover:text-white transition-colors"
                data-testid="view-all-button"
              >
                View All
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-lg h-64 mb-2"></div>
                  <div className="bg-gray-200 rounded h-4 mb-2"></div>
                  <div className="bg-gray-200 rounded h-3 w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4" data-testid="trending-grid">
              {trending.map((gallery, index) => (
                <Link
                  key={gallery.id}
                  to={`/gallery/${gallery.id}`}
                  className="group animate-fadeIn"
                  style={{ animationDelay: `${index * 0.05}s` }}
                  data-testid={`gallery-card-${gallery.id}`}
                >
                  <div className="relative overflow-hidden rounded-lg bg-white border border-gray-200 hover:border-gray-900 transition-all hover:shadow-lg">
                    <div className="aspect-[3/4] bg-gray-100">
                      <img
                        src={gallery.thumbnail}
                        alt={gallery.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300"%3E%3Crect fill="%23f3f4f6" width="200" height="300"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle" fill="%239ca3af" font-size="16" font-family="sans-serif"%3ENo Image%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                      <p className="text-white text-xs font-medium line-clamp-2">
                        {gallery.title}
                      </p>
                      {gallery.pageCount > 0 && (
                        <p className="text-white/80 text-xs mt-1">
                          {gallery.pageCount} pages
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <BookOpen className="w-5 h-5 text-gray-900" />
            <span className="text-lg font-semibold text-gray-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              DEX
            </span>
          </div>
          <p className="text-sm text-gray-600">
            Modern content platform · Built with care
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
