import React, { useState, useEffect } from 'react';
import { Users, Sparkles, Heart, RefreshCw } from 'lucide-react';
import { recommendationService, ProfileSimilarity } from '../services/recommendationService';
import { UserProfileCard } from './UserProfileCard';
import { useAuth } from '../contexts/AuthContext';

interface SimilarProfilesSectionProps {
  currentProfile?: any;
  onUserClick?: (userId: string) => void;
  onProfileInteraction?: () => void;
}

export const SimilarProfilesSection: React.FC<SimilarProfilesSectionProps> = ({
  currentProfile,
  onUserClick,
  onProfileInteraction
}) => {
  const [similarProfiles, setSimilarProfiles] = useState<ProfileSimilarity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (currentProfile) {
      loadSimilarProfiles();
    } else if (user) {
      loadPersonalizedRecommendations();
    }
  }, [currentProfile, user]);

  const loadSimilarProfiles = async () => {
    if (!currentProfile) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const recommendations = await recommendationService.findSimilarProfiles(
        currentProfile,
        {
          excludeUserId: user?.id,
          limit: 6,
          minSimilarityScore: 0.25
        }
      );
      
      setSimilarProfiles(recommendations);
    } catch (err) {
      console.error('Failed to load similar profiles:', err);
      setError('Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  const loadPersonalizedRecommendations = async () => {
    if (!user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const recommendations = await recommendationService.getPersonalizedRecommendations(
        user.id,
        6
      );
      
      setSimilarProfiles(recommendations);
    } catch (err) {
      console.error('Failed to load personalized recommendations:', err);
      setError('Failed to load recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (currentProfile) {
      loadSimilarProfiles();
    } else {
      loadPersonalizedRecommendations();
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <Users className="w-5 h-5 text-purple-600 mr-2" />
            {currentProfile ? 'Similar Profiles' : 'Recommended for You'}
          </h3>
        </div>
        
        <div className="grid gap-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="text-center py-8">
          <div className="text-red-500 mb-2">⚠️</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="text-purple-600 hover:text-purple-800 font-medium"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (similarProfiles.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <Users className="w-5 h-5 text-purple-600 mr-2" />
            {currentProfile ? 'Similar Profiles' : 'Recommended for You'}
          </h3>
          <button
            onClick={handleRefresh}
            className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
            title="Refresh recommendations"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        
        <div className="text-center py-8">
          <Sparkles className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-600">No similar profiles found yet</p>
          <p className="text-sm text-gray-500 mt-1">
            {currentProfile 
              ? 'Try creating more profiles to find better matches'
              : 'Create your first taste profile to get personalized recommendations'
            }
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <Users className="w-5 h-5 text-purple-600 mr-2" />
          {currentProfile ? 'Similar Profiles' : 'Recommended for You'}
        </h3>
        <button
          onClick={handleRefresh}
          className="p-2 text-gray-400 hover:text-purple-600 transition-colors"
          title="Refresh recommendations"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4">
        {similarProfiles.map((similarity, index) => (
          <div key={similarity.profile.id} className="relative">
            {/* Similarity Score Badge */}
            <div className="absolute top-2 right-2 z-10">
              <div className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium">
                {Math.round(similarity.similarityScore * 100)}% match
              </div>
            </div>

            {/* Profile Card */}
            <div className="border border-gray-200 rounded-lg hover:border-purple-200 transition-colors">
              <UserProfileCard
                profile={similarity.profile}
                onUserClick={onUserClick}
                showActions={false}
              />
              
              {/* Matching Details */}
              {(similarity.matchingTags.length > 0 || 
                similarity.matchingCities.length > 0 || 
                similarity.matchingCulturalItems.length > 0) && (
                <div className="px-4 pb-4 border-t border-gray-100">
                  <div className="text-xs text-gray-500 mb-2">Similar interests:</div>
                  <div className="flex flex-wrap gap-1">
                    {similarity.matchingTags.slice(0, 2).map((tag, i) => (
                      <span key={i} className="px-2 py-1 bg-purple-50 text-purple-600 rounded text-xs">
                        {tag}
                      </span>
                    ))}
                    {similarity.matchingCities.slice(0, 1).map((city, i) => (
                      <span key={i} className="px-2 py-1 bg-orange-50 text-orange-600 rounded text-xs">
                        📍 {city}
                      </span>
                    ))}
                    {similarity.matchingCulturalItems.slice(0, 1).map((item, i) => (
                      <span key={i} className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs">
                        {item.length > 20 ? `${item.substring(0, 20)}...` : item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {similarProfiles.length > 0 && (
        <div className="mt-4 text-center">
          <button
            onClick={handleRefresh}
            className="text-sm text-purple-600 hover:text-purple-800 font-medium flex items-center mx-auto"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Find More Similar Profiles
          </button>
        </div>
      )}
    </div>
  );
};