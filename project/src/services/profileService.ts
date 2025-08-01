import { supabase } from '../lib/supabase';
import { TasteProfile, FormData, UserProfile } from '../types';
import { notificationService } from './notificationService';

export class ProfileService {
  async createProfile(
    userId: string,
    title: string,
    description: string | null,
    tasteProfile: TasteProfile,
    formData: FormData,
    isPublic: boolean = true
  ): Promise<UserProfile> {
    const { data, error } = await supabase
      .from('taste_profiles')
      .insert({
        user_id: userId,
        title,
        description,
        mood_tags: tasteProfile.moodTags,
        taste_summary: tasteProfile.tasteSummary,
        cities: tasteProfile.cities,
        cultural_matches: tasteProfile.culturalMatches,
        taste_groups: tasteProfile.tasteGroups,
        local_place_recs: tasteProfile.localPlaceRecs || null,
        nearby_match: tasteProfile.nearbyMatch || null,
        confidence: tasteProfile.confidence,
        form_data: formData,
        is_public: isPublic,
      })
      .select(`
        *,
        users (
          id,
          username,
          display_name,
          avatar_url,
          location
        )
      `)
      .single();

    if (error) throw error;

    return this.mapDatabaseProfileToUserProfile(data);
  }

  async getUserProfiles(userId: string): Promise<UserProfile[]> {
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Query timeout')), 8000)
    );

    try {
      const result = await Promise.race([
        supabase
          .from('taste_profiles')
          .select(`
            *,
            users (
              id,
              username,
              display_name,
              avatar_url,
              location
            )
          `)
          .eq('user_id', userId)
          .eq('is_public', true)
          .order('created_at', { ascending: false }),
        timeoutPromise
      ]);

      if (result.error) throw result.error;
      return result.data.map(this.mapDatabaseProfileToUserProfile);
    } catch (error) {
      console.error('Failed to load user profiles:', error);
      return []; // Return empty array instead of throwing
    }
  }

  async getLikedProfiles(userId: string): Promise<UserProfile[]> {
    try {
      const { data, error } = await supabase
        .from('likes')
        .select(`
          taste_profiles (
            *,
            users (
              id,
              username,
              display_name,
              avatar_url,
              location
            )
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Filter out null profiles and map to UserProfile format
      const profiles = data
        .filter(like => like.taste_profiles)
        .map(like => this.mapDatabaseProfileToUserProfile(like.taste_profiles));

      return profiles;
    } catch (error) {
      console.error('Failed to load liked profiles:', error);
      return [];
    }
  }

  async getSavedProfiles(userId: string): Promise<UserProfile[]> {
    // For now, using likes table as saves table since we don't have a separate saves table
    // In a full implementation, you'd create a separate 'saved_profiles' table
    return this.getLikedProfiles(userId);
  }

  async getFeedProfiles(userId?: string, limit: number = 20): Promise<UserProfile[]> {
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Query timeout')), 8000)
    );

    try {
      const result = await Promise.race([
        supabase
          .from('taste_profiles')
          .select(`
            *,
            users (
              id,
              username,
              display_name,
              avatar_url,
              location,
              created_at
            )
          `)
          .eq('is_public', true)
          .order('created_at', { ascending: false })
          .limit(limit),
        timeoutPromise
      ]);

      if (result.error) throw result.error;

      // Enhance profiles with interaction data (with timeout protection)
      const enhancedProfiles = await Promise.all(
        result.data.map(async (profile) => {
          try {
            const [likeCount, isLiked] = await Promise.all([
              this.getProfileLikes(profile.id),
              userId ? this.isProfileLiked(userId, profile.id) : Promise.resolve(false)
            ]);
            
            const mappedProfile = this.mapDatabaseProfileToUserProfile(profile);
            return {
              ...mappedProfile,
              likeCount,
              isLiked,
              commentCount: 0,
              shareCount: 0,
              isSaved: false
            };
          } catch (error) {
            console.error('Failed to load profile interactions:', error);
            const mappedProfile = this.mapDatabaseProfileToUserProfile(profile);
            return {
              ...mappedProfile,
              likeCount: 0,
              isLiked: false,
              commentCount: 0,
              shareCount: 0,
              isSaved: false
            };
          }
        })
      );

      return enhancedProfiles;
    } catch (error) {
      console.error('Failed to load feed profiles:', error);
      return []; // Return empty array instead of throwing
    }
  }

  async updateProfile(
    profileId: string,
    userId: string,
    title: string,
    description: string | null,
    isPublic: boolean = true
  ): Promise<UserProfile> {
    const { data, error } = await supabase
      .from('taste_profiles')
      .update({
        title,
        description,
        is_public: isPublic,
        updated_at: new Date().toISOString()
      })
      .eq('id', profileId)
      .eq('user_id', userId) // Ensure user can only update their own profiles
      .select(`
        *,
        users (
          id,
          username,
          display_name,
          avatar_url,
          location
        )
      `)
      .single();

    if (error) throw error;

    return this.mapDatabaseProfileToUserProfile(data);
  }

  async deleteProfile(profileId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('taste_profiles')
      .delete()
      .eq('id', profileId)
      .eq('user_id', userId); // Ensure user can only delete their own profiles

    if (error) throw error;
  }

  async likeProfile(userId: string, profileId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('likes')
        .upsert({
          user_id: userId,
          profile_id: profileId,
        }, {
          onConflict: 'user_id,profile_id'
        });

      if (error) {
        console.error('Error liking profile:', error);
        throw error;
      }

      // Create notification for profile owner
      try {
        const { data: profileData } = await supabase
          .from('taste_profiles')
          .select('user_id, users(display_name)')
          .eq('id', profileId)
          .single();

        if (profileData) {
          const { data: actorData } = await supabase
            .from('users')
            .select('display_name')
            .eq('id', userId)
            .single();

          if (actorData) {
            await notificationService.createLikeNotification(
              profileData.user_id,
              userId,
              profileId,
              actorData.display_name
            );
          }
        }
      } catch (notificationError) {
        console.error('Failed to create like notification:', notificationError);
        // Don't throw - notification failure shouldn't break the like
      }
    } catch (error) {
      console.error('Failed to like profile:', error);
      throw error;
    }
  }

  async unlikeProfile(userId: string, profileId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('user_id', userId)
        .eq('profile_id', profileId);

      if (error) {
        console.error('Error unliking profile:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to unlike profile:', error);
      throw error;
    }
  }

  // Save/unsave profile functionality
  async saveProfile(userId: string, profileId: string): Promise<void> {
    try {
      // First check if saved_profiles table exists, if not we'll use a simple approach
      const { error } = await supabase
        .from('likes') // Using likes table for now, could be extended to saves table
        .upsert({
          user_id: userId,
          profile_id: profileId,
        }, {
          onConflict: 'user_id,profile_id'
        });

      if (error) {
        console.error('Error saving profile:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
      throw error;
    }
  }

  async unsaveProfile(userId: string, profileId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('user_id', userId)
        .eq('profile_id', profileId);

      if (error) {
        console.error('Error unsaving profile:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to unsave profile:', error);
      throw error;
    }
  }

  async isProfileSaved(userId: string, profileId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('user_id', userId)
        .eq('profile_id', profileId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking if profile is saved:', error);
        return false;
      }
      return !!data;
    } catch (error) {
      console.error('Failed to check if profile is saved:', error);
      return false;
    }
  }

  // Comments functionality
  async createComment(userId: string, profileId: string, content: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('comments')
        .insert({
          user_id: userId,
          profile_id: profileId,
          content: content.trim(),
        })
        .select(`
          *,
          users (
            id,
            username,
            display_name,
            avatar_url
          )
        `)
        .single();

      if (error) {
        console.error('Error creating comment:', error);
        throw error;
      }

      // Create notification for profile owner
      try {
        const { data: profileData } = await supabase
          .from('taste_profiles')
          .select('user_id')
          .eq('id', profileId)
          .single();

        if (profileData && data.users) {
          await notificationService.createCommentNotification(
            profileData.user_id,
            userId,
            profileId,
            data.users.display_name
          );
        }
      } catch (notificationError) {
        console.error('Failed to create comment notification:', notificationError);
        // Don't throw - notification failure shouldn't break the comment
      }

      return data;
    } catch (error) {
      console.error('Failed to create comment:', error);
      throw error;
    }
  }

  async getProfileComments(profileId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          users (
            id,
            username,
            display_name,
            avatar_url
          )
        `)
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error getting profile comments:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Failed to get profile comments:', error);
      return [];
    }
  }

  // Comment likes functionality
  async likeComment(userId: string, commentId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('comment_likes')
        .upsert({
          user_id: userId,
          comment_id: commentId,
        }, {
          onConflict: 'user_id,comment_id'
        });

      if (error) {
        console.error('Error liking comment:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to like comment:', error);
      throw error;
    }
  }

  async unlikeComment(userId: string, commentId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('comment_likes')
        .delete()
        .eq('user_id', userId)
        .eq('comment_id', commentId);

      if (error) {
        console.error('Error unliking comment:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to unlike comment:', error);
      throw error;
    }
  }

  async getCommentLikes(commentId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('comment_likes')
        .select('*', { count: 'exact', head: true })
        .eq('comment_id', commentId);

      if (error) {
        console.error('Error getting comment likes:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Failed to get comment likes:', error);
      return 0;
    }
  }

  async isCommentLiked(userId: string, commentId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('comment_likes')
        .select('id')
        .eq('user_id', userId)
        .eq('comment_id', commentId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking if comment is liked:', error);
        return false;
      }
      return !!data;
    } catch (error) {
      console.error('Failed to check if comment is liked:', error);
      return false;
    }
  }

  // Comment replies functionality
  async createCommentReply(userId: string, commentId: string, content: string): Promise<any> {
    try {
      if (!content || !content.trim()) {
        throw new Error('Reply content cannot be empty');
      }

      const { data, error } = await supabase
        .from('comment_replies')
        .insert({
          user_id: userId,
          comment_id: commentId,
          content: content.trim(),
        })
        .select(`
          *,
          users (
            id,
            username,
            display_name,
            avatar_url
          )
        `)
        .single();

      if (error) {
        console.error('Error creating comment reply:', error);
        throw error;
      }

      // Create notification for comment owner
      try {
        const { data: commentData } = await supabase
          .from('comments')
          .select('user_id')
          .eq('id', commentId)
          .single();

        if (commentData && data.users) {
          await notificationService.createReplyNotification(
            commentData.user_id,
            userId,
            commentId,
            data.users.display_name
          );
        }
      } catch (notificationError) {
        console.error('Failed to create reply notification:', notificationError);
        // Don't throw - notification failure shouldn't break the reply
      }

      return data;
    } catch (error) {
      console.error('Failed to create comment reply:', error);
      throw error;
    }
  }

  async getCommentReplies(commentId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('comment_replies')
        .select(`
          *,
          users (
            id,
            username,
            display_name,
            avatar_url
          )
        `)
        .eq('comment_id', commentId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error getting comment replies:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Failed to get comment replies:', error);
      return [];
    }
  }

  async getCommentReplyCount(commentId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('comment_replies')
        .select('*', { count: 'exact', head: true })
        .eq('comment_id', commentId);

      if (error) {
        console.error('Error getting comment reply count:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Failed to get comment reply count:', error);
      return 0;
    }
  }

  async deleteCommentReply(replyId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('comment_replies')
        .delete()
        .eq('id', replyId)
        .eq('user_id', userId); // Ensure user can only delete their own replies

      if (error) {
        console.error('Error deleting comment reply:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to delete comment reply:', error);
      throw error;
    }
  }
  async deleteComment(commentId: string, userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', userId); // Ensure user can only delete their own comments

      if (error) {
        console.error('Error deleting comment:', error);
        throw error;
      }
    } catch (error) {
      console.error('Failed to delete comment:', error);
      throw error;
    }
  }

  async getCommentCount(profileId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('comments')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profileId);

      if (error) {
        console.error('Error getting comment count:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Failed to get comment count:', error);
      return 0;
    }
  }

  async getProfileLikes(profileId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profileId);

      if (error) {
        console.error('Error getting profile likes:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Failed to get profile likes:', error);
      return 0;
    }
  }

  async isProfileLiked(userId: string, profileId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('likes')
        .select('id')
        .eq('user_id', userId)
        .eq('profile_id', profileId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking if profile is liked:', error);
        return false;
      }
      return !!data;
    } catch (error) {
      console.error('Failed to check if profile is liked:', error);
      return false;
    }
  }

  // Follow functionality
  async followUser(followerId: string, followingId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('follows')
        .upsert({
          follower_id: followerId,
          following_id: followingId,
        }, {
          onConflict: 'follower_id,following_id'
        });

      if (error) {
        throw error;
      }

      // Create notification for followed user
      try {
        const { data: actorData } = await supabase
          .from('users')
          .select('display_name')
          .eq('id', followerId)
          .single();

        if (actorData) {
          await notificationService.createFollowNotification(
            followingId,
            followerId,
            actorData.display_name
          );
        }
      } catch (notificationError) {
        console.error('Failed to create follow notification:', notificationError);
        // Don't throw - notification failure shouldn't break the follow
      }
    } catch (error) {
      console.error('Failed to follow user:', error);
      throw error;
    }
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', followerId)
        .eq('following_id', followingId);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to unfollow user:', error);
      throw error;
    }
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', followerId)
        .eq('following_id', followingId)
        .maybeSingle();

      if (error) {
        console.error('Error checking follow status:', error);
        return false;
      }
      return !!data;
    } catch (error) {
      console.error('Failed to check follow status:', error);
      return false;
    }
  }

  async getFollowerCount(userId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', userId);

      if (error) {
        console.error('Error getting follower count:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Failed to get follower count:', error);
      return 0;
    }
  }

  async getFollowingCount(userId: string): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', userId);

      if (error) {
        console.error('Error getting following count:', error);
        return 0;
      }
      return count || 0;
    } catch (error) {
      console.error('Failed to get following count:', error);
      return 0;
    }
  }

  private mapDatabaseProfileToUserProfile(data: any): UserProfile {
    return {
      id: data.id,
      userId: data.user_id,
      user: data.users ? {
        id: data.users.id,
        username: data.users.username,
        displayName: data.users.display_name,
        avatar: data.users.avatar_url,
        location: data.users.location,
        joinedAt: data.created_at, // Use profile creation date as fallback
        followerCount: 0, // Will be calculated separately
        followingCount: 0, // Will be calculated separately
        profileCount: 0, // Will be calculated separately
      } : undefined,
      title: data.title,
      description: data.description,
      tasteProfile: {
        moodTags: data.mood_tags,
        tasteSummary: data.taste_summary,
        cities: data.cities,
        culturalMatches: data.cultural_matches,
        tasteGroups: data.taste_groups,
        localPlaceRecs: data.local_place_recs,
        nearbyMatch: data.nearby_match,
        confidence: data.confidence,
        generatedAt: data.created_at,
      },
      formData: data.form_data,
      isPublic: data.is_public,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      likeCount: 0, // Will be calculated separately
      commentCount: 0, // Will be calculated separately
      shareCount: 0, // Will be calculated separately
    };
  }
}

export const profileService = new ProfileService();