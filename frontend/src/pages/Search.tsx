import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Search as SearchIcon, Filter } from 'lucide-react';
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

interface SearchResponse {
  galleries: Gallery[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

const Search: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const query = searchParams.get('q');
    if (query) {
      setSearchQuery(query);
      performSearch(query, 1);
    } else {
      fetchTrending();
    }
  }, [searchParams]);

  const fetchTrending = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/trending`, {
        params: { limit: 24 }
      });
      setGalleries(response.data.galleries || []);
      setHasMore(response.data.hasMore || false);
    } catch (error) {
      console.error('Failed to fetch trending:', error);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async (query: string, pageNum: number) => {
    if (!query.trim()) return;

    try {
      setLoading(true);
      const response = await axios.get<SearchResponse>(`${API}/search`, {
        params: {
          q: query,
          page: pageNum,
          limit: 24
        }
      });
      setGalleries(response.data.galleries || []);
      setPage(pageNum);
      setHasMore(response.data.hasMore || false);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ q: searchQuery });
    }
  };

  const loadMore = () => {
    const query = searchParams.get('q');
    if (query) {
      performSearch(query, page + 1);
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
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mt-6">
            <div className="relative max-w-3xl mx-auto">
              <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search for content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-5 text-base border-2 border-gray-200 rounded-xl focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 transition-all"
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
      </header>

      {/* Results */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <h2 
              className="text-2xl font-bold text-gray-900"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              data-testid="results-title"
            >
              {searchParams.get('q') ? `Results for "${searchParams.get('q')}"` : 'Browse All'}
            </h2>
            {galleries.length > 0 && (
              <p className="text-sm text-gray-600 mt-1" data-testid="results-count">
                {galleries.length} results found
              </p>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {[...Array(24)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-lg h-64 mb-2"></div>
                  <div className="bg-gray-200 rounded h-4 mb-2"></div>
                  <div className="bg-gray-200 rounded h-3 w-2/3"></div>
                </div>
              ))}
            </div>
          ) : galleries.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4" data-testid="results-grid">
                {galleries.map((gallery, index) => (
                  <Link
                    key={gallery.id}
                    to={`/gallery/${gallery.id}`}
                    className="group animate-fadeIn"
                    style={{ animationDelay: `${index * 0.03}s` }}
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

              {hasMore && (
                <div className="mt-12 text-center">
                  <Button
                    onClick={loadMore}
                    disabled={loading}
                    className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-6 rounded-lg text-base transition-colors"
                    data-testid="load-more-button"
                  >
                    {loading ? 'Loading...' : 'Load More'}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16" data-testid="no-results">
              <SearchIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                No Results Found
              </h3>
              <p className="text-gray-600">
                Try adjusting your search terms or browse trending content
              </p>
              <Link to="/">
                <Button className="mt-6 bg-gray-900 hover:bg-gray-800 text-white" data-testid="back-home-button">
                  Back to Home
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Search;
