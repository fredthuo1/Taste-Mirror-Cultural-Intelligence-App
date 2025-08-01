import React from 'react';
import { Sparkles, MapPin, Palette, Users, Star, Calendar, Download, Share2 } from 'lucide-react';
import { TasteProfile } from '../types';
import { SimilarProfilesSection } from './SimilarProfilesSection';

interface ProfileDisplayProps {
  profile: TasteProfile;
  currentProfile?: any;
  onShare?: () => void;
  onDownload?: () => void;
  onUserClick?: (userId: string) => void;
}

export const ProfileDisplay: React.FC<ProfileDisplayProps> = ({ 
  profile, 
  currentProfile,
  onShare, 
  onDownload,
  onUserClick
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'text-green-600 bg-green-100';
    if (confidence >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-orange-600 bg-orange-100';
  };

  const handleShare = async () => {
    if (!profile) return;
    
    const shareText = `Check out my Taste Mirror profile! My mood tags: ${profile.moodTags.join(', ')}.`;
    const shareUrl = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Taste Mirror Profile',
          text: shareText,
          url: shareUrl
        });
      } catch (error) {
        console.log('Share failed:', error);
        // Fallback to clipboard
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
            // Could show a toast notification here
          } catch (clipboardError) {
            console.log('Clipboard failed:', clipboardError);
          }
        }
      }
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        // Could show a toast notification here
      } catch (error) {
        console.log('Clipboard failed:', error);
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
          <Sparkles className="w-6 h-6 text-purple-600 mr-2" />
          Your Cultural Identity
        </h2>
        
        <div className="flex items-center space-x-2">
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(profile.confidence)}`}>
            {profile.confidence}% match
          </div>
          
          <div className="flex space-x-1">
            {onShare && (
              <button
                onClick={onShare}
                className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                title="Share profile"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
            {onDownload && (
              <button
                onClick={onDownload}
                className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                title="Download profile"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="text-xs text-gray-400 flex items-center">
        <Calendar className="w-3 h-3 mr-1" />
        Generated {formatDate(profile.generatedAt)}
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <Star className="w-4 h-4 mr-2 text-yellow-500" />
            Mood Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.moodTags.map((tag, index) => (
              <span 
                key={index} 
                className="px-4 py-2 bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 rounded-full text-sm font-medium shadow-sm hover:shadow-md transition-shadow"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-800 mb-3">Taste Summary</h3>
          <div className="bg-gradient-to-r from-purple-50 to-orange-50 p-4 rounded-lg border-l-4 border-purple-400">
            <p className="text-gray-700 leading-relaxed italic text-lg">
              {profile.tasteSummary}
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <MapPin className="w-4 h-4 mr-2 text-red-500" />
            You'd Love These Places
          </h3>
          <div className="grid gap-2">
            {profile.cities.map((city, index) => (
              <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="w-3 h-3 bg-gradient-to-r from-orange-400 to-red-400 rounded-full mr-3"></span>
                <span className="text-gray-700 font-medium">{city}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <Palette className="w-4 h-4 mr-2 text-blue-500" />
            Cultural Vibe Matches
          </h3>
          <div className="grid gap-2">
            {profile.culturalMatches.map((match, index) => (
              <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <span className="w-3 h-3 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full mr-3"></span>
                <span className="text-gray-700">{match}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <Users className="w-4 h-4 mr-2 text-green-500" />
            Taste Groups
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.tasteGroups.map((group, index) => (
              <span 
                key={index} 
                className="px-4 py-2 bg-gradient-to-r from-purple-100 via-blue-100 to-orange-100 text-gray-700 rounded-full text-sm font-medium shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              >
                {group}
              </span>
            ))}
          </div>
        </div>

        {profile.localPlaceRecs && profile.localPlaceRecs.length > 0 && (
          <div>
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
              <MapPin className="w-4 h-4 mr-2 text-green-500" />
              Local Place Recommendations
            </h3>
            <div className="grid gap-2">
              {profile.localPlaceRecs.map((place, index) => (
                <div key={index} className="flex items-center p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg hover:from-green-100 hover:to-blue-100 transition-colors">
                  <span className="w-3 h-3 bg-gradient-to-r from-green-400 to-blue-400 rounded-full mr-3"></span>
                  <span className="text-gray-700">{place}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {profile.nearbyMatch && (
          <div>
            <h3 className="font-semibold text-gray-800 mb-3">Nearby Vibe Match</h3>
            <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border-l-4 border-green-400">
              <p className="text-gray-700 leading-relaxed">
                {profile.nearbyMatch}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Similar Profiles Section */}
      {currentProfile && (
        <SimilarProfilesSection
          currentProfile={currentProfile}
          onUserClick={onUserClick}
        />
      )}
    </div>
  );
};