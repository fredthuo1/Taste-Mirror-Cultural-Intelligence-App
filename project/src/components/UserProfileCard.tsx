import React from 'react';
import { MapPin, Calendar, Users, Heart, MessageCircle, Share2, Bookmark, MoreHorizontal, Edit } from 'lucide-react';
import { UserProfile } from '../types';

interface UserProfileCardProps {
  profile: UserProfile;
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
  onSave?: () => void;
  onUserClick?: (userId: string) => void;
  onEdit?: () => void;
  showActions?: boolean;
  isOwnProfile?: boolean;
}

export const UserProfileCard: React.FC<UserProfileCardProps> = ({
  profile,
  onLike,
  onComment,
  onShare,
  onSave,
  onUserClick,
  onEdit,
  showActions = true,
  isOwnProfile = false
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-600 bg-green-100';
    if (confidence >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-orange-600 bg-orange-100';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => onUserClick?.(profile.userId)}
              className="flex-shrink-0"
            >
              <img
                src={profile.user?.avatar || `https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=80&h=80&dpr=2`}
                alt={profile.user?.displayName}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-100"
              />
            </button>
            <div>
              <button
                onClick={() => onUserClick?.(profile.userId)}
                className="font-semibold text-gray-800 hover:text-purple-600 transition-colors"
                title={`View ${profile.user?.displayName}'s profile`}
              >
                {profile.user?.displayName}
              </button>
              <p className="text-sm text-gray-500">@{profile.user?.username}</p>
              <div className="flex items-center text-xs text-gray-400 mt-1">
                <Calendar className="w-3 h-3 mr-1" />
                {formatDate(profile.createdAt)}
                {profile.user?.location && (
                  <>
                    <span className="mx-2">•</span>
                    <MapPin className="w-3 h-3 mr-1" />
                    {profile.user.location}
                  </>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(profile.tasteProfile.confidence)}`}>
              {profile.tasteProfile.confidence}% match
            </div>
            {isOwnProfile && onEdit && (
              <button
                onClick={onEdit}
                className="text-gray-400 hover:text-purple-600 p-2 transition-colors"
                title="Edit profile"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
            <button className="text-gray-400 hover:text-gray-600 p-1">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pb-4">
        <h3 className="font-semibold text-gray-800 mb-2">{profile.title}</h3>
        {profile.description && (
          <p className="text-gray-600 text-sm mb-4">{profile.description}</p>
        )}

        {/* Mood Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {profile.tasteProfile.moodTags.map((tag, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 rounded-full text-xs font-medium"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Taste Summary */}
        <div className="bg-gradient-to-r from-purple-50 to-orange-50 p-4 rounded-lg mb-4">
          <p className="text-gray-700 text-sm leading-relaxed italic">
            {profile.tasteProfile.tasteSummary}
          </p>
        </div>

        {/* Cities */}
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Dream Destinations</h4>
          <div className="flex flex-wrap gap-2">
            {profile.tasteProfile.cities.slice(0, 3).map((city, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
              >
                {city}
              </span>
            ))}
          </div>
        </div>

        {/* Local Recommendations */}
        {profile.tasteProfile.localPlaceRecs && profile.tasteProfile.localPlaceRecs.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Local Recommendations</h4>
            <div className="space-y-1">
              {profile.tasteProfile.localPlaceRecs.slice(0, 2).map((place, index) => (
                <div key={index} className="text-xs text-gray-600 bg-green-50 px-2 py-1 rounded">
                  {place}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Taste Groups */}
        <div className="flex flex-wrap gap-2">
          {profile.tasteProfile.tasteGroups.map((group, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gradient-to-r from-purple-100 via-blue-100 to-orange-100 text-gray-700 rounded text-xs font-medium"
            >
              {group}
            </span>
          ))}
        </div>
      </div>

      {/* Actions */}
      {showActions && (
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <button
              onClick={onLike}
              className={`flex items-center space-x-1 text-sm transition-colors ${
                profile.isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${profile.isLiked ? 'fill-current' : ''}`} />
              <span>{profile.likeCount}</span>
            </button>
            
            <button
              onClick={onComment}
              className="flex items-center space-x-1 text-sm text-gray-500 hover:text-blue-500 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{profile.commentCount}</span>
            </button>
            
            <button
              onClick={onShare}
              className="flex items-center space-x-1 text-sm text-gray-500 hover:text-green-500 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>{profile.shareCount}</span>
            </button>
          </div>
          
          <button
            onClick={onSave}
            className={`p-2 rounded-lg transition-colors ${
              profile.isSaved ? 'text-purple-600 bg-purple-50' : 'text-gray-400 hover:text-purple-600 hover:bg-purple-50'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${profile.isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      )}
    </div>
  );
};