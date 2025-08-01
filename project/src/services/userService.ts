import { supabase } from '../lib/supabase';
import { User } from '../types';

export class UserService {
  async updateUserProfile(
    userId: string,
    userData: {
      displayName: string;
      username: string;
      bio: string;
      location: string;
      avatar: string;
    }
  ): Promise<User> {
    // Check if username is already taken by another user
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('id')
      .eq('username', userData.username)
      .neq('id', userId)
      .maybeSingle();

    if (checkError && checkError.code !== 'PGRST116') {
      throw checkError;
    }

    if (existingUser) {
      throw new Error('Username is already taken');
    }

    // Update user profile
    const { data, error } = await supabase
      .from('users')
      .update({
        display_name: userData.displayName,
        username: userData.username,
        bio: userData.bio || null,
        location: userData.location || null,
        avatar_url: userData.avatar || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return {
      id: data.id,
      username: data.username,
      displayName: data.display_name,
      bio: data.bio,
      avatar: data.avatar_url,
      location: data.location,
      joinedAt: data.created_at,
      followerCount: 0, // Will be calculated separately
      followingCount: 0, // Will be calculated separately
      profileCount: 0, // Will be calculated separately
    };
  }

  async getUserById(userId: string): Promise<User | null> {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // User not found
        }
        throw error;
      }

      return {
        id: data.id,
        username: data.username,
        displayName: data.display_name,
        bio: data.bio,
        avatar: data.avatar_url,
        location: data.location,
        joinedAt: data.created_at,
        followerCount: 0, // Will be calculated separately
        followingCount: 0, // Will be calculated separately
        profileCount: 0, // Will be calculated separately
      };
    } catch (error) {
      console.error('Failed to get user by ID:', error);
      return null;
    }
  }
}

export const userService = new UserService();