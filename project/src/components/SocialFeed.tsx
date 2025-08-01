import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, Users, Filter } from 'lucide-react';
import { UserProfile, FeedItem } from '../types';
import { UserProfileCard } from './UserProfileCard';
import { SimilarProfilesSection } from './SimilarProfilesSection';
import { CommentsModal } from './CommentsModal';
import { useAuth } from '../contexts/AuthContext';
import { profileService } from '../services/profileService';
import { recommendationService } from '../services/recommendationService';

interface SocialFeedProps {
  onUserClick?: (userId: string) => void;
}

export const SocialFeed: React.FC<SocialFeedProps> = ({ onUserClick }) => {
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'following' | 'trending'>('all');
  const [trendingProfiles, setTrendingProfiles] = useState<any[]>([]);
  const [commentingProfile, setCommentingProfile] = useState<FeedItem | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadFeed();
  }, [filter]);

  const loadFeed = async () => {
    setLoading(true);
    try {
      let profiles: any[] = [];
      
      if (filter === 'trending') {
        profiles = await recommendationService.getTrendingProfiles(20);
      } else if (filter === 'following') {
        // TODO: Implement following feed
        profiles = await profileService.getFeedProfiles(user?.id, 20);
      } else {
        profiles = await profileService.getFeedProfiles(user?.id, 20);
      }
      
      // Enhance profiles with interaction data
      const enhancedProfiles = await Promise.all(
        profiles.map(async (profile) => {
          try {
            const [likeCount, isLiked] = await Promise.all([
              profileService.getProfileLikes(profile.id),
              user ? profileService.isProfileLiked(user.id, profile.id) : Promise.resolve(false)
            ]);
            
            const [commentCount, isSaved] = await Promise.all([
              profileService.getCommentCount(profile.id),
              user ? profileService.isProfileSaved(user.id, profile.id) : Promise.resolve(false)
            ]);
            
            return {
              ...profile,
              likeCount,
              isLiked,
              commentCount,
              shareCount: 0, // TODO: Implement shares
              isSaved,
              isFollowing: user && profile.user ? 
                await profileService.isFollowing(user.id, profile.user.id) : false
            };
          } catch (error) {
            console.error('Failed to load profile interactions:', error);
            return {
              ...profile,
              likeCount: 0,
              isLiked: false,
              commentCount: 0,
              shareCount: 0,
              isSaved: false,
              isFollowing: false
            };
          }
        })
      );
          
      setFeedItems(enhancedProfiles);
    } catch (error) {
      console.error('Failed to load feed:', error);
      setFeedItems([]);
    }
    setLoading(false);
  };

  const handleLike = async (profileId: string) => {
    if (!user) return;
    
    const profile = feedItems.find(item => item.id === profileId);
    if (!profile) return;
    
    // Optimistically update UI
    setFeedItems(items =>
      items.map(item =>
        item.id === profileId
          ? {
              ...item,
              isLiked: !item.isLiked,
              likeCount: item.isLiked ? item.likeCount - 1 : item.likeCount + 1
            }
          : item
      )
    );
    
    try {
      // Update database
      if (profile.isLiked) {
        await profileService.unlikeProfile(user.id, profileId);
      } else {
        await profileService.likeProfile(user.id, profileId);
      }
    } catch (error) {
      console.error('Failed to update like status:', error);
      // Revert optimistic update on error
      setFeedItems(items =>
        items.map(item =>
          item.id === profileId
            ? {
                ...item,
                isLiked: !item.isLiked,
                likeCount: item.isLiked ? item.likeCount + 1 : item.likeCount - 1
              }
            : item
        )
      );
    }
  };

  const handleSave = (profileId: string) => {
    if (!user) return;
    
    const profile = feedItems.find(item => item.id === profileId);
    if (!profile) return;
    
    // Optimistically update UI
    setFeedItems(items =>
      items.map(item =>
        item.id === profileId
          ? { ...item, isSaved: !item.isSaved }
          : item
      )
    );
    
    // Update database
    const updateSave = async () => {
      try {
        if (profile.isSaved) {
          await profileService.unsaveProfile(user.id, profileId);
        } else {
          await profileService.saveProfile(user.id, profileId);
        }
      } catch (error) {
        console.error('Failed to update save status:', error);
        // Revert optimistic update on error
        setFeedItems(items =>
          items.map(item =>
            item.id === profileId
              ? { ...item, isSaved: !item.isSaved }
              : item
          )
        );
      }
    };
    
    updateSave();
  };

  const handleShare = (profileId: string) => {
    const profile = feedItems.find(item => item.id === profileId);
    if (!profile) return;
    
    const shareText = `Check out this amazing taste profile: "${profile.title}" by ${profile.user?.displayName}. Mood: ${profile.tasteProfile.moodTags.join(', ')}`;
    const shareUrl = `${window.location.origin}?profile=${profileId}`;
    
    if (navigator.share) {
      navigator.share({
        title: profile.title,
        text: shareText,
        url: shareUrl
      }).catch(error => {
        console.log('Share failed:', error);
        // Fallback to clipboard
        if (navigator.clipboard) {
          navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        }
      });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
    }
  };

  const handleComment = async (profileId: string) => {
    if (!user) return;
    
    const profile = feedItems.find(item => item.id === profileId);
    if (profile) {
      setCommentingProfile(profile);
    }
  };

  const handleCommentCountChange = (newCount: number) => {
    if (!commentingProfile) return;
    
    setFeedItems(items =>
      items.map(item =>
        item.id === commentingProfile.id
          ? { ...item, commentCount: newCount }
          : item
      )
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-32"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
              <div className="flex space-x-2">
                <div className="h-6 bg-gray-200 rounded-full w-16"></div>
                <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                <div className="h-6 bg-gray-200 rounded-full w-18"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Recommendations Section */}
      {user && filter === 'all' && (
        <SimilarProfilesSection
          onUserClick={onUserClick}
          onProfileInteraction={() => loadFeed()}
        />
      )}

      {/* Filter Tabs */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800 flex items-center">
            <Sparkles className="w-5 h-5 text-purple-600 mr-2" />
            Cultural Feed
          </h2>
          <Filter className="w-5 h-5 text-gray-400" />
        </div>
        
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            All Profiles
          </button>
          <button
            onClick={() => setFilter('following')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
              filter === 'following'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Users className="w-4 h-4 mr-1" />
            Following
          </button>
          <button
            onClick={() => setFilter('trending')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
              filter === 'trending'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <TrendingUp className="w-4 h-4 mr-1" />
            Trending
          </button>
        </div>
      </div>

      {/* Feed Items */}
      {feedItems.map(item => (
        <UserProfileCard
          key={item.id}
          profile={item}
          onLike={() => handleLike(item.id)}
          onComment={() => handleComment(item.id)}
          onShare={() => handleShare(item.id)}
          onSave={() => handleSave(item.id)}
          onUserClick={onUserClick}
        />
      ))}

      {feedItems.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
          <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-800 mb-2">No profiles yet</h3>
          <p className="text-gray-600">Be the first to share your taste profile!</p>
        </div>
      )}

      {/* Comments Modal */}
      {commentingProfile && (
        <CommentsModal
          profile={commentingProfile}
          isOpen={!!commentingProfile}
          onClose={() => setCommentingProfile(null)}
          onCommentCountChange={handleCommentCountChange}
        />
      )}
    </div>
  );
};