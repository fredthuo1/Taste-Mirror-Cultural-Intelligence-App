import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Calendar, Users, Heart, MessageCircle, Share2, Settings, UserPlus, UserMinus, Edit } from 'lucide-react';
import { User, UserProfile as UserProfileType } from '../types';
import { UserProfileCard } from './UserProfileCard';
import { ProfileEditModal } from './ProfileEditModal';
import { UserProfileEditModal } from './UserProfileEditModal';
import { CommentsModal } from './CommentsModal';
import { useAuth } from '../contexts/AuthContext';
import { profileService } from '../services/profileService';
import { userService } from '../services/userService';
import { supabase } from '../lib/supabase';

interface UserProfileProps {
  userId: string;
  onBack: () => void;
  onUserClick?: (userId: string) => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ userId, onBack, onUserClick }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profiles, setProfiles] = useState<UserProfileType[]>([]);
  const [likedProfiles, setLikedProfiles] = useState<UserProfileType[]>([]);
  const [savedProfiles, setSavedProfiles] = useState<UserProfileType[]>([]);
  const [loading, setLoading] = useState(true);
  const [tabLoading, setTabLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profiles' | 'liked' | 'saved'>('profiles');
  const [editingProfile, setEditingProfile] = useState<UserProfileType | null>(null);
  const [editingUser, setEditingUser] = useState(false);
  const [commentingProfile, setCommentingProfile] = useState<UserProfileType | null>(null);
  const { user: currentUser } = useAuth();

  const isOwnProfile = currentUser?.id === userId;

  useEffect(() => {
    loadUserData();
  }, [userId]);

  useEffect(() => {
    if (isOwnProfile && activeTab !== 'profiles') {
      loadTabData();
    }
  }, [activeTab, isOwnProfile]);

  const loadUserData = async () => {
    setLoading(true);

    try {
      // Get user profiles
      const userProfiles = await profileService.getUserProfiles(userId);
      
      if (userProfiles.length > 0 && userProfiles[0].user) {
        const userData = userProfiles[0].user;
        
        // Get follower/following counts
        const [followerCount, followingCount] = await Promise.all([
          profileService.getFollowerCount(userId),
          profileService.getFollowingCount(userId)
        ]);
        
        setUser({
          ...userData,
          followerCount,
          followingCount,
          profileCount: userProfiles.length,
          isVerified: false // TODO: Implement verification
        });
        setProfiles(userProfiles);
      } else {
        // If no profiles, try to get user data from auth
        if (currentUser && currentUser.id === userId) {
          const [followerCount, followingCount] = await Promise.all([
            profileService.getFollowerCount(userId),
            profileService.getFollowingCount(userId)
          ]);
          
          setUser({
            id: currentUser.id,
            username: currentUser.username,
            displayName: currentUser.displayName,
            avatar: currentUser.avatar,
            location: undefined,
            bio: undefined,
            joinedAt: new Date().toISOString(),
            followerCount,
            followingCount,
            profileCount: 0,
            isVerified: false
          });
        } else {
          // Try to fetch user data from users table
          try {
            const { data: userData, error } = await supabase
              .from('users')
              .select('*')
              .eq('id', userId)
              .single();
            
            if (!error && userData) {
              const [followerCount, followingCount] = await Promise.all([
                profileService.getFollowerCount(userId),
                profileService.getFollowingCount(userId)
              ]);
              
              setUser({
                id: userData.id,
                username: userData.username,
                displayName: userData.display_name,
                avatar: userData.avatar_url,
                location: userData.location,
                bio: userData.bio,
                joinedAt: userData.created_at,
                followerCount,
                followingCount,
                profileCount: 0,
                isVerified: false
              });
            }
          } catch (fetchError) {
            console.error('Failed to fetch user data:', fetchError);
          }
        }
        setProfiles([]);
      }
      
      // Check if current user is following this user
      if (currentUser && !isOwnProfile) {
        const following = await profileService.isFollowing(currentUser.id, userId);
        setIsFollowing(following);
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
      setUser(null);
      setProfiles([]);
    }
    setLoading(false);
  };

  const loadTabData = async () => {
    if (!user || !isOwnProfile) return;
    
    setTabLoading(true);
    try {
      if (activeTab === 'liked') {
        const liked = await profileService.getLikedProfiles(userId);
        setLikedProfiles(liked);
      } else if (activeTab === 'saved') {
        const saved = await profileService.getSavedProfiles(userId);
        setSavedProfiles(saved);
      }
    } catch (error) {
      console.error(`Failed to load ${activeTab} profiles:`, error);
    } finally {
      setTabLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!user || !currentUser) return;
    
    try {
      if (isFollowing) {
        await profileService.unfollowUser(currentUser.id, userId);
        setIsFollowing(false);
        setUser(prev => prev ? {
          ...prev,
          followerCount: prev.followerCount - 1
        } : null);
      } else {
        await profileService.followUser(currentUser.id, userId);
        setIsFollowing(true);
        setUser(prev => prev ? {
          ...prev,
          followerCount: prev.followerCount + 1
        } : null);
      }
    } catch (error) {
      console.error('Failed to update follow status:', error);
      // Revert optimistic update on error
      // Could show a toast notification here
    }
  };

  const handleEditProfile = (profile: UserProfileType) => {
    console.log('Edit profile clicked:', profile.id);
    setEditingProfile(profile);
  };

  const handleLike = async (profileId: string) => {
    if (!currentUser) return;
    
    const profile = profiles.find(p => p.id === profileId);
    if (!profile) return;
    
    // Optimistically update UI
    setProfiles(prev =>
      prev.map(p =>
        p.id === profileId
          ? {
              ...p,
              isLiked: !p.isLiked,
              likeCount: p.isLiked ? p.likeCount - 1 : p.likeCount + 1
            }
          : p
      )
    );
    
    try {
      // Update database
      if (profile.isLiked) {
        await profileService.unlikeProfile(currentUser.id, profileId);
      } else {
        await profileService.likeProfile(currentUser.id, profileId);
      }
    } catch (error) {
      console.error('Failed to update like status:', error);
      // Revert optimistic update on error
      setProfiles(prev =>
        prev.map(p =>
          p.id === profileId
            ? {
                ...p,
                isLiked: !p.isLiked,
                likeCount: p.isLiked ? p.likeCount + 1 : p.likeCount - 1
              }
            : p
        )
      );
    }
  };

  const handleComment = async (profileId: string) => {
    if (!currentUser) return;
    
    const profile = profiles.find(p => p.id === profileId);
    if (profile) {
      setCommentingProfile(profile);
    }
  };

  const handleCommentCountChange = (profileId: string, newCount: number) => {
    setProfiles(prev =>
      prev.map(p =>
        p.id === profileId
          ? { ...p, commentCount: newCount }
          : p
      )
    );
    
    // Also update in liked and saved profiles if they exist
    setLikedProfiles(prev =>
      prev.map(p =>
        p.id === profileId
          ? { ...p, commentCount: newCount }
          : p
      )
    );
    
    setSavedProfiles(prev =>
      prev.map(p =>
        p.id === profileId
          ? { ...p, commentCount: newCount }
          : p
      )
    );
  };

  const handleShare = (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId);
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
        if (navigator.clipboard) {
          navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        }
      });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
    }
  };

  const handleSave = (profileId: string) => {
    if (!currentUser) return;
    
    const profile = profiles.find(p => p.id === profileId);
    if (!profile) return;
    
    // Optimistically update UI
    setProfiles(prev =>
      prev.map(p =>
        p.id === profileId
          ? { ...p, isSaved: !p.isSaved }
          : p
      )
    );
    
    // Update database
    const updateSave = async () => {
      try {
        if (profile.isSaved) {
          await profileService.unsaveProfile(currentUser.id, profileId);
        } else {
          await profileService.saveProfile(currentUser.id, profileId);
        }
      } catch (error) {
        console.error('Failed to update save status:', error);
        // Revert optimistic update on error
        setProfiles(prev =>
          prev.map(p =>
            p.id === profileId
              ? { ...p, isSaved: !p.isSaved }
              : p
          )
        );
      }
    };
    
    updateSave();
  };

  const handleEditUser = () => {
    setEditingUser(true);
  };

  const handleSaveUser = async (userData: {
    displayName: string;
    username: string;
    bio: string;
    location: string;
    avatar: string;
  }) => {
    if (!user || !currentUser) return;

    try {
      const updatedUser = await userService.updateUserProfile(currentUser.id, userData);
      
      // Update local user state
      setUser({
        ...user,
        ...updatedUser
      });

      setEditingUser(false);
    } catch (error) {
      console.error('Failed to update user profile:', error);
      throw error;
    }
  };

  const handleSaveProfile = async (title: string, description: string, isPublic: boolean) => {
    if (!editingProfile || !currentUser) return;

    try {
      const updatedProfile = await profileService.updateProfile(
        editingProfile.id,
        currentUser.id,
        title,
        description,
        isPublic
      );

      // Update the profiles list
      setProfiles(prev => 
        prev.map(p => p.id === updatedProfile.id ? updatedProfile : p)
      );

      setEditingProfile(null);
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  };

  const handleDeleteProfile = async () => {
    if (!editingProfile || !currentUser) return;

    try {
      await profileService.deleteProfile(editingProfile.id, currentUser.id);

      // Remove from profiles list
      setProfiles(prev => prev.filter(p => p.id !== editingProfile.id));

      // Update user profile count
      if (user) {
        setUser({
          ...user,
          profileCount: user.profileCount - 1
        });
      }

      setEditingProfile(null);
    } catch (error) {
      console.error('Failed to delete profile:', error);
      throw error;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gray-200 rounded-full"></div>
            <div className="space-y-2">
              <div className="h-6 bg-gray-200 rounded w-48"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
              <div className="h-4 bg-gray-200 rounded w-64"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">User not found</p>
        <button
          onClick={onBack}
          className="mt-4 text-purple-600 hover:text-purple-800"
        >
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Cover */}
        <div className="h-32 bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400"></div>
        
        {/* Profile Info */}
        <div className="p-6 -mt-16 relative">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <button
                onClick={onBack}
                className="mt-16 p-2 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              
              <div>
                <img
                  src={user.avatar}
                  alt={user.displayName}
                  className="w-20 h-20 rounded-full object-cover ring-4 ring-white shadow-lg"
                />
                <div className="mt-4">
                  <div className="flex items-center space-x-2">
                    <h1 className="text-2xl font-bold text-gray-800">{user.displayName}</h1>
                    {user.isVerified && (
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-600">@{user.username}</p>
                  
                  {user.bio && (
                    <p className="text-gray-700 mt-2 max-w-md">{user.bio}</p>
                  )}
                  
                  <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500">
                    {user.location && (
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {user.location}
                      </div>
                    )}
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      Joined {formatDate(user.joinedAt)}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6 mt-3">
                    <div className="text-sm">
                      <span className="font-semibold text-gray-800">{user.followerCount.toLocaleString()}</span>
                      <span className="text-gray-600 ml-1">followers</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-semibold text-gray-800">{user.followingCount.toLocaleString()}</span>
                      <span className="text-gray-600 ml-1">following</span>
                    </div>
                    <div className="text-sm">
                      <span className="font-semibold text-gray-800">{user.profileCount}</span>
                      <span className="text-gray-600 ml-1">profiles</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="flex items-center space-x-2 mt-16">
              {isOwnProfile ? (
                <div className="flex space-x-2">
                  <button 
                    onClick={handleEditUser}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex items-center"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Profile
                  </button>
                  <button className="p-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    onClick={handleFollow}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center ${
                      isFollowing
                        ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        : 'bg-purple-600 text-white hover:bg-purple-700'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserMinus className="w-4 h-4 mr-2" />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Follow
                      </>
                    )}
                  </button>
                  <button className="p-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                    <MessageCircle className="w-4 h-4" />
                  </button>
                  <button className="p-2 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-lg">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('profiles')}
            className={`px-6 py-4 font-medium transition-colors ${
              activeTab === 'profiles'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Profiles ({user.profileCount})
          </button>
          {isOwnProfile && (
            <>
              <button
                onClick={() => setActiveTab('liked')}
                className={`px-6 py-4 font-medium transition-colors ${
                  activeTab === 'liked'
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Heart className="w-4 h-4 inline mr-1" />
                Liked
              </button>
              <button
                onClick={() => setActiveTab('saved')}
                className={`px-6 py-4 font-medium transition-colors ${
                  activeTab === 'saved'
                    ? 'text-purple-600 border-b-2 border-purple-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                Saved
              </button>
            </>
          )}
        </div>
        
        <div className="p-6">
          {tabLoading && (
            <div className="text-center py-8">
              <div className="animate-spin w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading...</p>
            </div>
          )}
          
          {activeTab === 'profiles' && (
            <div className="space-y-6">
              {profiles.map(profile => (
                <UserProfileCard
                  key={profile.id}
                  profile={profile}
                  isOwnProfile={isOwnProfile}
                  onEdit={() => handleEditProfile(profile)}
                  onLike={() => handleLike(profile.id)}
                  onComment={() => handleComment(profile.id)}
                  onShare={() => handleShare(profile.id)}
                  onSave={() => handleSave(profile.id)}
                  showActions={true}
                  onUserClick={undefined}
                />
              ))}
              {profiles.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-600">No profiles yet</p>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'liked' && !tabLoading && (
            <div className="text-center py-8">
              {likedProfiles.length > 0 ? (
                <div className="space-y-6">
                  {likedProfiles.map(profile => (
                    <UserProfileCard
                      key={profile.id}
                      profile={profile}
                      onLike={() => handleLike(profile.id)}
                      onComment={() => handleComment(profile.id)}
                      onShare={() => handleShare(profile.id)}
                      onSave={() => handleSave(profile.id)}
                      showActions={true}
                      onUserClick={onUserClick}
                    />
                  ))}
                </div>
              ) : (
                <>
                  <Heart className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-600">No liked profiles yet</p>
                </>
              )}
            </div>
          )}
          
          {activeTab === 'saved' && !tabLoading && (
            <div className="text-center py-8">
              {savedProfiles.length > 0 ? (
                <div className="space-y-6">
                  {savedProfiles.map(profile => (
                    <UserProfileCard
                      key={profile.id}
                      profile={profile}
                      onLike={() => handleLike(profile.id)}
                      onComment={() => handleComment(profile.id)}
                      onShare={() => handleShare(profile.id)}
                      onSave={() => handleSave(profile.id)}
                      showActions={true}
                      onUserClick={onUserClick}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No saved profiles yet</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editingProfile && (
        <ProfileEditModal
          profile={editingProfile}
          isOpen={!!editingProfile}
          onClose={() => setEditingProfile(null)}
          onSave={handleSaveProfile}
          onDelete={handleDeleteProfile}
        />
      )}

      {/* Edit User Profile Modal */}
      {editingUser && user && (
        <UserProfileEditModal
          user={user}
          isOpen={editingUser}
          onClose={() => setEditingUser(false)}
          onSave={handleSaveUser}
        />
      )}

      {/* Comments Modal */}
      {commentingProfile && (
        <CommentsModal
          profile={commentingProfile}
          isOpen={!!commentingProfile}
          onClose={() => setCommentingProfile(null)}
          onCommentCountChange={(newCount) => handleCommentCountChange(commentingProfile.id, newCount)}
        />
      )}
    </div>
  );
};