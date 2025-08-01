export interface TasteProfile {
  moodTags: string[];
  tasteSummary: string;
  cities: string[];
  culturalMatches: string[];
  tasteGroups: string[];
  localPlaceRecs?: string[];
  nearbyMatch?: string;
  confidence: number;
  generatedAt: string;
}

export interface FormData {
  location: string;
  preferences: string;
  businessDescription: string;
}

export interface ValidationErrors {
  preferences?: string;
  location?: string;
  businessDescription?: string;
}

export interface GenerationOptions {
  creativity: 'conservative' | 'balanced' | 'creative';
  focus: 'broad' | 'specific';
  useQlooAPI?: boolean;
}

export interface QlooRecommendations {
  similarMusic: string[];
  similarBooks: string[];
  similarFilms: string[];
  similarFashion: string[];
  similarCuisines: string[];
  similarCities: string[];
  localPlaces: Array<{
    name: string;
    category: string;
    vibe: string;
  }>;
}

// Social Media Types
export interface User {
  id: string;
  username: string;
  displayName: string;
  bio?: string;
  avatar?: string;
  location?: string;
  joinedAt: string;
  isVerified?: boolean;
  followerCount: number;
  followingCount: number;
  profileCount: number;
}

export interface UserProfile {
  id: string;
  userId: string;
  user?: User;
  title: string;
  description?: string;
  tasteProfile: TasteProfile;
  formData: FormData;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  isLiked?: boolean;
  isSaved?: boolean;
}

export interface Comment {
  id: string;
  profileId: string;
  userId: string;
  user?: User;
  content: string;
  createdAt: string;
  likeCount: number;
  isLiked?: boolean;
  replyCount: number;
  replies?: CommentReply[];
  showReplies?: boolean;
}

export interface CommentReply {
  id: string;
  commentId: string;
  userId: string;
  user?: User;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface Like {
  id: string;
  userId: string;
  profileId: string;
  createdAt: string;
}

export interface SavedProfile {
  id: string;
  userId: string;
  profileId: string;
  createdAt: string;
}

export interface FeedItem extends UserProfile {
  isFollowing?: boolean;
  mutualFollowers?: User[];
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatar?: string;
  emailConfirmed?: boolean;
}