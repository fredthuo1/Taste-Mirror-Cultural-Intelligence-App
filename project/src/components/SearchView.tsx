import React, { useState } from 'react';
import { Search, Filter, TrendingUp, Users, Hash } from 'lucide-react';
import { UserProfileCard } from './UserProfileCard';
import { UserProfile, User } from '../types';
import { supabase } from '../lib/supabase';

interface SearchViewProps {
  onUserClick?: (userId: string) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({ onUserClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'users' | 'profiles' | 'tags'>('all');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));

    // Mock search results
    const mockResults = [
      {
        type: 'profile',
        data: {
          id: '1',
          userId: '2',
          user: {
            id: '2',
            username: 'culturalcurator',
            displayName: 'Maya Chen',
            avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2',
            location: 'Brooklyn, NY'
          },
          title: 'My Autumn Aesthetic',
          description: 'Exploring the intersection of melancholy and beauty',
          tasteProfile: {
            moodTags: ['Contemplative', 'Nostalgic', 'Artistic'],
            tasteSummary: 'You are a collector of moments and meanings...',
            cities: ['Edinburgh, Scotland', 'Kyoto, Japan', 'Montreal, Canada'],
            culturalMatches: ['Book: Norwegian Wood', 'Film: Lost in Translation'],
            tasteGroups: ['#AnalogSouls', '#CuratedMinimalists'],
            confidence: 89,
            generatedAt: '2024-12-20T10:30:00Z'
          },
          formData: { location: '', preferences: '', businessDescription: '' },
          isPublic: true,
          createdAt: '2024-12-20T10:30:00Z',
          updatedAt: '2024-12-20T10:30:00Z',
          likeCount: 47,
          commentCount: 12,
          shareCount: 8,
          isLiked: false,
          isSaved: false
        }
      }
    ];

    setResults(mockResults);
    setLoading(false);
  };

  const trendingTags = [
    '#AnalogSouls', '#CuratedMinimalists', '#VintageModern', '#ArtisticNomads',
    '#DreamyAesthetes', '#IndieWanderers', '#CulturalCurators', '#MindfulLiving'
  ];

  const suggestedUsers = [
    {
      id: '2',
      username: 'culturalcurator',
      displayName: 'Maya Chen',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2',
      followerCount: 1247,
      bio: 'Curator of moments and meanings ✨'
    },
    {
      id: '3',
      username: 'wanderlustpoet',
      displayName: 'Alex Rivera',
      avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2',
      followerCount: 892,
      bio: 'Digital nomad finding poetry in places 🌍'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center space-x-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                handleSearch(e.target.value);
              }}
              placeholder="Search profiles, users, or tags..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          <button className="p-3 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
            <Filter className="w-5 h-5" />
          </button>
        </div>

        {/* Search Type Tabs */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSearchType('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              searchType === 'all'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setSearchType('users')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
              searchType === 'users'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Users className="w-4 h-4 mr-1" />
            Users
          </button>
          <button
            onClick={() => setSearchType('profiles')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              searchType === 'profiles'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Profiles
          </button>
          <button
            onClick={() => setSearchType('tags')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
              searchType === 'tags'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Hash className="w-4 h-4 mr-1" />
            Tags
          </button>
        </div>
      </div>

      {/* Search Results */}
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Searching...</p>
        </div>
      )}

      {searchQuery && !loading && results.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-800">
            Search Results for "{searchQuery}"
          </h3>
          {results.map((result, index) => (
            <div key={index}>
              {result.type === 'profile' && (
                <UserProfileCard
                  profile={result.data}
                  onUserClick={onUserClick}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {searchQuery && !loading && results.length === 0 && (
        <div className="text-center py-8 bg-white rounded-2xl shadow-lg">
          <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No results found</h3>
          <p className="text-gray-600">Try searching for different keywords or browse trending content below.</p>
        </div>
      )}

      {/* Trending & Suggestions */}
      {!searchQuery && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Trending Tags */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 text-orange-500 mr-2" />
              Trending Tags
            </h3>
            <div className="space-y-2">
              {trendingTags.map((tag, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSearchQuery(tag);
                    handleSearch(tag);
                  }}
                  className="block w-full text-left px-3 py-2 rounded-lg hover:bg-purple-50 hover:text-purple-600 transition-colors"
                >
                  <span className="font-medium">{tag}</span>
                  <span className="text-sm text-gray-500 ml-2">
                    {Math.floor(Math.random() * 500) + 100} profiles
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Suggested Users */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Users className="w-5 h-5 text-blue-500 mr-2" />
              Suggested Users
            </h3>
            <div className="space-y-4">
              {suggestedUsers.map((user) => (
                <div key={user.id} className="flex items-center justify-between">
                  <button
                    onClick={() => onUserClick?.(user.id)}
                    className="flex items-center space-x-3 flex-1 text-left"
                  >
                    <img
                      src={user.avatar}
                      alt={user.displayName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium text-gray-800">{user.displayName}</p>
                      <p className="text-sm text-gray-500">@{user.username}</p>
                      <p className="text-xs text-gray-400">{user.followerCount} followers</p>
                    </div>
                  </button>
                  <button className="px-3 py-1 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors">
                    Follow
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};