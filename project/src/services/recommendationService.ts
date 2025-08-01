import { supabase } from '../lib/supabase';

export interface ProfileSimilarity {
  profile: any;
  similarityScore: number;
  matchingTags: string[];
  matchingCities: string[];
  matchingCulturalItems: string[];
  matchingTasteGroups: string[];
}

export interface RecommendationFilters {
  minSimilarityScore?: number;
  excludeUserId?: string;
  limit?: number;
  includeFollowing?: boolean;
}

export class RecommendationService {
  /**
   * Find similar profiles based on taste preferences
   */
  async findSimilarProfiles(
    targetProfile: any,
    filters: RecommendationFilters = {}
  ): Promise<ProfileSimilarity[]> {
    const {
      minSimilarityScore = 0.3,
      excludeUserId,
      limit = 10,
      includeFollowing = true
    } = filters;

    try {
      // Get all public profiles from database
      const { data: profiles, error } = await supabase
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
        .neq('user_id', excludeUserId || '')
        .order('created_at', { ascending: false })
        .limit(100); // Get more profiles to analyze

      if (error) throw error;

      // Calculate similarity scores
      const similarities = profiles
        .map(profile => this.calculateSimilarity(targetProfile, profile))
        .filter(similarity => similarity.similarityScore >= minSimilarityScore)
        .sort((a, b) => b.similarityScore - a.similarityScore)
        .slice(0, limit);

      return similarities;
    } catch (error) {
      console.error('Failed to find similar profiles:', error);
      return [];
    }
  }

  /**
   * Calculate similarity score between two profiles
   */
  private calculateSimilarity(targetProfile: any, compareProfile: any): ProfileSimilarity {
    const target = targetProfile.tasteProfile || targetProfile;
    const compare = {
      moodTags: compareProfile.mood_tags || [],
      cities: compareProfile.cities || [],
      culturalMatches: compareProfile.cultural_matches || [],
      tasteGroups: compareProfile.taste_groups || []
    };

    // Calculate individual similarity scores
    const moodTagSimilarity = this.calculateArraySimilarity(
      target.moodTags || [],
      compare.moodTags
    );

    const citySimilarity = this.calculateArraySimilarity(
      target.cities || [],
      compare.cities
    );

    const culturalSimilarity = this.calculateArraySimilarity(
      target.culturalMatches || [],
      compare.culturalMatches
    );

    const tasteGroupSimilarity = this.calculateArraySimilarity(
      target.tasteGroups || [],
      compare.tasteGroups
    );

    // Text similarity for taste summary
    const textSimilarity = this.calculateTextSimilarity(
      target.tasteSummary || '',
      compareProfile.taste_summary || ''
    );

    // Weighted similarity score
    const similarityScore = (
      moodTagSimilarity.score * 0.25 +
      citySimilarity.score * 0.20 +
      culturalSimilarity.score * 0.30 +
      tasteGroupSimilarity.score * 0.15 +
      textSimilarity * 0.10
    );

    return {
      profile: this.mapDatabaseProfileToUserProfile(compareProfile),
      similarityScore: Math.round(similarityScore * 100) / 100,
      matchingTags: moodTagSimilarity.matches,
      matchingCities: citySimilarity.matches,
      matchingCulturalItems: culturalSimilarity.matches,
      matchingTasteGroups: tasteGroupSimilarity.matches
    };
  }

  /**
   * Calculate similarity between two arrays
   */
  private calculateArraySimilarity(arr1: string[], arr2: string[]): {
    score: number;
    matches: string[];
  } {
    if (!arr1.length || !arr2.length) {
      return { score: 0, matches: [] };
    }

    // Normalize strings for comparison (lowercase, trim)
    const normalized1 = arr1.map(item => item.toLowerCase().trim());
    const normalized2 = arr2.map(item => item.toLowerCase().trim());

    // Find exact matches
    const exactMatches = normalized1.filter(item => normalized2.includes(item));
    
    // Find partial matches (for cultural items like "Book: Title" vs "Book: Other Title")
    const partialMatches = [];
    for (const item1 of normalized1) {
      for (const item2 of normalized2) {
        if (item1 !== item2 && this.isPartialMatch(item1, item2)) {
          partialMatches.push(item1);
          break;
        }
      }
    }

    const totalMatches = exactMatches.length + (partialMatches.length * 0.5);
    const maxPossibleMatches = Math.max(arr1.length, arr2.length);
    const score = totalMatches / maxPossibleMatches;

    // Return original case matches for display
    const displayMatches = arr1.filter(item => 
      exactMatches.includes(item.toLowerCase().trim()) ||
      partialMatches.includes(item.toLowerCase().trim())
    );

    return { score, matches: displayMatches };
  }

  /**
   * Check if two strings are partial matches
   */
  private isPartialMatch(str1: string, str2: string): boolean {
    // Check for common prefixes (like "Book:", "Film:", "Artist:")
    const prefixes = ['book:', 'film:', 'artist:', 'music:', 'fashion:', 'cuisine:'];
    
    for (const prefix of prefixes) {
      if (str1.startsWith(prefix) && str2.startsWith(prefix)) {
        return true;
      }
    }

    // Check for common words (at least 2 words in common)
    const words1 = str1.split(' ').filter(w => w.length > 2);
    const words2 = str2.split(' ').filter(w => w.length > 2);
    const commonWords = words1.filter(w => words2.includes(w));
    
    return commonWords.length >= 2;
  }

  /**
   * Calculate text similarity using simple word overlap
   */
  private calculateTextSimilarity(text1: string, text2: string): number {
    if (!text1 || !text2) return 0;

    const words1 = text1.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 3); // Only meaningful words

    const words2 = text2.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 3);

    if (!words1.length || !words2.length) return 0;

    const commonWords = words1.filter(w => words2.includes(w));
    return commonWords.length / Math.max(words1.length, words2.length);
  }

  /**
   * Get trending profiles based on recent activity
   */
  async getTrendingProfiles(limit: number = 10): Promise<any[]> {
    try {
      // Get profiles with most recent likes and comments
      const { data: profiles, error } = await supabase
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
        .limit(limit * 2); // Get more to filter by activity

      if (error) throw error;

      // Calculate trending score based on recent activity
      const profilesWithActivity = await Promise.all(
        profiles.map(async (profile) => {
          try {
            const [likeCount, commentCount] = await Promise.all([
              this.getRecentLikes(profile.id),
              this.getRecentComments(profile.id)
            ]);

            const trendingScore = (likeCount * 2) + (commentCount * 3);
            
            return {
              ...this.mapDatabaseProfileToUserProfile(profile),
              trendingScore,
              likeCount,
              commentCount
            };
          } catch (error) {
            return {
              ...this.mapDatabaseProfileToUserProfile(profile),
              trendingScore: 0,
              likeCount: 0,
              commentCount: 0
            };
          }
        })
      );

      return profilesWithActivity
        .sort((a, b) => b.trendingScore - a.trendingScore)
        .slice(0, limit);
    } catch (error) {
      console.error('Failed to get trending profiles:', error);
      return [];
    }
  }

  /**
   * Get recent likes count (last 7 days)
   */
  private async getRecentLikes(profileId: string): Promise<number> {
    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { count, error } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profileId)
        .gte('created_at', sevenDaysAgo.toISOString());

      if (error) throw error;
      return count || 0;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Get recent comments count (last 7 days)
   */
  private async getRecentComments(profileId: string): Promise<number> {
    try {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { count, error } = await supabase
        .from('comments')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profileId)
        .gte('created_at', sevenDaysAgo.toISOString());

      if (error) throw error;
      return count || 0;
    } catch (error) {
      return 0;
    }
  }

  /**
   * Get personalized recommendations for a user
   */
  async getPersonalizedRecommendations(
    userId: string,
    limit: number = 10
  ): Promise<ProfileSimilarity[]> {
    try {
      // Get user's most recent profile as reference
      const { data: userProfiles, error } = await supabase
        .from('taste_profiles')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error || !userProfiles.length) {
        // Fallback to trending profiles if user has no profiles
        const trending = await this.getTrendingProfiles(limit);
        return trending.map(profile => ({
          profile,
          similarityScore: 0.5,
          matchingTags: [],
          matchingCities: [],
          matchingCulturalItems: [],
          matchingTasteGroups: []
        }));
      }

      const userProfile = userProfiles[0];
      
      return await this.findSimilarProfiles(userProfile, {
        excludeUserId: userId,
        limit,
        minSimilarityScore: 0.2
      });
    } catch (error) {
      console.error('Failed to get personalized recommendations:', error);
      return [];
    }
  }

  /**
   * Map database profile to UserProfile format
   */
  private mapDatabaseProfileToUserProfile(data: any): any {
    return {
      id: data.id,
      userId: data.user_id,
      user: data.users ? {
        id: data.users.id,
        username: data.users.username,
        displayName: data.users.display_name,
        avatar: data.users.avatar_url,
        location: data.users.location,
        joinedAt: data.users.created_at,
        followerCount: 0,
        followingCount: 0,
        profileCount: 0,
      } : undefined,
      title: data.title,
      description: data.description,
      tasteProfile: {
        moodTags: data.mood_tags || [],
        tasteSummary: data.taste_summary || '',
        cities: data.cities || [],
        culturalMatches: data.cultural_matches || [],
        tasteGroups: data.taste_groups || [],
        localPlaceRecs: data.local_place_recs,
        nearbyMatch: data.nearby_match,
        confidence: data.confidence || 0,
        generatedAt: data.created_at,
      },
      formData: data.form_data || {},
      isPublic: data.is_public,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      likeCount: 0,
      commentCount: 0,
      shareCount: 0,
    };
  }
}

export const recommendationService = new RecommendationService();