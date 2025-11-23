import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

interface Image {
  id: string;
  page: number;
  url: string;
  thumbnail: string;
  width?: number;
  height?: number;
}

interface GalleryData {
  id: string;
  title: string;
  type: string;
  language: string;
  tags: string[];
  artists: string[];
  series: string[];
  characters: string[];
  images: Image[];
  pageCount: number;
  publishedAt?: string;
}

const Gallery: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [gallery, setGallery] = useState<GalleryData | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    if (id) {
      fetchGallery(id);
    }
  }, [id]);

  const fetchGallery = async (galleryId: string) => {
    try {
      setLoading(true);
      const response = await axios.get<GalleryData>(`${API}/gallery/${galleryId}`);
      setGallery(response.data);
    } catch (error) {
      console.error('Failed to fetch gallery:', error);
    } finally {
      setLoading(false);
    }
  };

  const goToPage = (page: number) => {
    if (gallery && page >= 1 && page <= gallery.pageCount) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleImageError = (page: number) => {
    setImageError(prev => ({ ...prev, [page]: true }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!gallery) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Gallery Not Found</h3>
          <Link to="/">
            <Button className="mt-4 bg-gray-900 hover:bg-gray-800 text-white" data-testid="back-home-button">
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentImage = gallery.images[currentPage - 1];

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
            <Link to="/search">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                data-testid="back-to-search"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-[1fr_300px] gap-8">
          {/* Main Content */}
          <div>
            {/* Gallery Info */}
            <div className="mb-6 animate-fadeIn">
              <h1 
                className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4"
                style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                data-testid="gallery-title"
              >
                {gallery.title}
              </h1>
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Type:</span> {gallery.type}
                </div>
                <div>
                  <span className="font-medium">Language:</span> {gallery.language}
                </div>
                <div>
                  <span className="font-medium">Pages:</span> {gallery.pageCount}
                </div>
              </div>
              {gallery.artists.length > 0 && (
                <div className="mt-3 text-sm text-gray-600">
                  <span className="font-medium">Artists:</span> {gallery.artists.join(', ')}
                </div>
              )}
            </div>

            {/* Image Viewer */}
            <div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden animate-slideUp">
              <div className="aspect-[3/4] relative bg-gray-100 flex items-center justify-center" data-testid="image-viewer">
                {currentImage && !imageError[currentPage] ? (
                  <img
                    src={currentImage.url}
                    alt={`Page ${currentPage}`}
                    className="max-w-full max-h-full object-contain"
                    onError={() => handleImageError(currentPage)}
                  />
                ) : (
                  <div className="text-center text-gray-500">
                    <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>Image not available</p>
                  </div>
                )}
              </div>

              {/* Navigation Controls */}
              <div className="bg-white border-t border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  <Button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    variant="outline"
                    size="sm"
                    className="border-gray-300 hover:border-gray-900"
                    data-testid="prev-page-button"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </Button>
                  <span className="text-sm font-medium text-gray-900" data-testid="page-indicator">
                    Page {currentPage} of {gallery.pageCount}
                  </span>
                  <Button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === gallery.pageCount}
                    variant="outline"
                    size="sm"
                    className="border-gray-300 hover:border-gray-900"
                    data-testid="next-page-button"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:sticky lg:top-20 lg:h-fit animate-fadeIn" style={{ animationDelay: '0.2s' }}>
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
              <h3 
                className="text-lg font-bold text-gray-900 mb-4"
                style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                data-testid="chapters-title"
              >
                All Pages
              </h3>
              <ScrollArea className="h-[600px] pr-4">
                <div className="grid grid-cols-2 gap-3">
                  {gallery.images.map((image, index) => (
                    <button
                      key={image.id}
                      onClick={() => goToPage(index + 1)}
                      className={`relative aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                        currentPage === index + 1
                          ? 'border-gray-900 shadow-md'
                          : 'border-gray-200 hover:border-gray-400'
                      }`}
                      data-testid={`page-thumbnail-${index + 1}`}
                    >
                      <img
                        src={image.thumbnail}
                        alt={`Page ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="150" viewBox="0 0 100 150"%3E%3Crect fill="%23f3f4f6" width="100" height="150"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle" fill="%239ca3af" font-size="12" font-family="sans-serif"%3E${index + 1}%3C/text%3E%3C/svg%3E';
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <span className="text-white text-sm font-bold">{index + 1}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Tags */}
            {gallery.tags.length > 0 && (
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-6 mt-4">
                <h3 
                  className="text-lg font-bold text-gray-900 mb-3"
                  style={{ fontFamily: 'Space Grotesk, sans-serif' }}
                  data-testid="tags-title"
                >
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {gallery.tags.slice(0, 10).map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs text-gray-700 hover:border-gray-900 transition-colors cursor-pointer"
                      data-testid={`tag-${index}`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Gallery;
