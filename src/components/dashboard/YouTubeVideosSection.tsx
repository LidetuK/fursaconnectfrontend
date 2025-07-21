import React, { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Play,
  Eye,
  ThumbsUp,
  MessageCircle,
  Calendar,
  RefreshCw,
  ExternalLink,
  Youtube,
  Search
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  duration?: string;
  url: string;
  channelTitle: string;
}

const YouTubeVideosSection = () => {
  const { user } = useAuth();
  const [videos, setVideos] = useState<YouTubeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [channel, setChannel] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchYouTubeData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Fetching YouTube data...');
      const response = await fetch('https://premium-promospace-production.up.railway.app/auth/youtube/channel', {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('YouTube API response:', data);
      
      if (data.error) {
        setError(data.error);
      } else {
        setChannel(data.channel);
        setVideos(data.videos || []);
        console.log('Videos set:', data.videos?.length || 0);
      }
    } catch (err: any) {
      console.error('Failed to fetch YouTube data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch YouTube data on component mount
  useEffect(() => {
    fetchYouTubeData();
  }, []);

  // Listen for Google OAuth completion event
  useEffect(() => {
    const handleGoogleOAuthComplete = (event: CustomEvent) => {
      console.log('Google OAuth completed, refreshing YouTube videos:', event.detail);
      if (event.detail.status === 'connected') {
        fetchYouTubeData();
      }
    };

    window.addEventListener('googleOAuthComplete', handleGoogleOAuthComplete as EventListener);

    return () => {
      window.removeEventListener('googleOAuthComplete', handleGoogleOAuthComplete as EventListener);
    };
  }, []);

  const formatNumber = (num: number | string | undefined) => {
    // Handle undefined, null, or invalid values
    if (num === undefined || num === null || num === '') return '0';
    
    // Convert to number if it's a string
    const numberValue = typeof num === 'string' ? parseInt(num, 10) : num;
    
    // Handle NaN or invalid numbers
    if (isNaN(numberValue)) return '0';
    
    if (numberValue >= 1000000) {
      return (numberValue / 1000000).toFixed(1) + 'M';
    } else if (numberValue >= 1000) {
      return (numberValue / 1000).toFixed(1) + 'K';
    }
    return numberValue.toString();
  };

  const formatDate = (dateString: string) => {
    try {
      if (!dateString) return 'Invalid Date';
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid Date';
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Invalid Date';
    }
  };

  const formatDuration = (duration: string) => {
    // Handle undefined, null, or empty duration
    if (!duration) return '0:00';
    
    // Convert ISO 8601 duration to readable format
    const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
    if (!match) return '0:00';
    
    const hours = match[1] ? match[1].replace('H', '') : '0';
    const minutes = match[2] ? match[2].replace('M', '') : '0';
    const seconds = match[3] ? match[3].replace('S', '') : '0';
    
    if (hours !== '0') {
      return `${hours}:${minutes.padStart(2, '0')}:${seconds.padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.padStart(2, '0')}`;
  };

  const getFilteredVideos = () => {
    if (!searchQuery) return videos;
    return videos.filter(video => 
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const handleRefresh = () => {
    fetchYouTubeData();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">YouTube Videos</h1>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            disabled
            className="border-gray-300 text-gray-700"
          >
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            Loading...
          </Button>
        </div>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading YouTube videos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
              <Youtube className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">YouTube Videos</h1>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={fetchYouTubeData}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
        <div className="text-center py-8">
          <Youtube className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-red-500 mb-2">Failed to load YouTube videos</p>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    );
  }

  const filteredVideos = getFilteredVideos();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center">
            <Youtube className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">YouTube Videos</h1>
          {channel && (
            <span className="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded-full">
              {channel.snippet?.title || 'Channel'}
            </span>
          )}
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleRefresh}
          className="border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          type="text"
          placeholder="Search videos..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Channel Info */}
      {channel && (
        <Card className="border border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              {channel.snippet?.thumbnails?.default?.url && (
                <img 
                  src={channel.snippet.thumbnails.default.url} 
                  alt="Channel" 
                  className="w-16 h-16 rounded-full"
                />
              )}
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {channel.snippet?.title}
                </h3>
                <p className="text-sm text-gray-600 mb-1">
                  {channel.snippet?.description?.substring(0, 100)}...
                </p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>Subscribers: {formatNumber(channel.statistics?.subscriberCount)}</span>
                  <span>Videos: {formatNumber(channel.statistics?.videoCount)}</span>
                  <span>Views: {formatNumber(channel.statistics?.viewCount)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Videos Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Recent Videos ({filteredVideos.length})
        </h2>
        
        {filteredVideos.length === 0 ? (
          <div className="text-center py-8">
            <Play className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">
              {searchQuery ? 'No videos match your search' : 'No videos found'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => (
              <Card key={video.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                <CardContent className="p-0">
                  {/* Thumbnail */}
                  <div className="relative">
                    {video.thumbnail ? (
                      <img 
                        src={video.thumbnail} 
                        alt={video.title}
                        className="w-full h-48 object-cover rounded-t-lg"
                        onError={(e) => {
                          console.log('Thumbnail failed to load:', video.thumbnail);
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-200 rounded-t-lg flex items-center justify-center">
                        <Play className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                    <div className="absolute bottom-2 right-2 bg-black bg-opacity-75 text-white text-xs px-2 py-1 rounded">
                      {formatDuration(video.duration)}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <div className="bg-black bg-opacity-50 rounded-full p-3">
                        <Play className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </div>
                  
                  {/* Video Info */}
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-2">
                      {video.title}
                    </h3>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{formatNumber(video.viewCount)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <ThumbsUp className="w-4 h-4" />
                        <span>{formatNumber(video.likeCount)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>{formatNumber(video.commentCount)}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(video.publishedAt)}</span>
                      </div>
                    </div>
                    
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => window.open(video.url, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Watch on YouTube
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default YouTubeVideosSection; 