import { supabase } from '../lib/supabase';
import { AuthUser } from '../types';

export class AuthService {
  async signUp(email: string, password: string, username: string, displayName: string): Promise<AuthUser> {
    // Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          username,
          display_name: displayName
        }
      }
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Failed to create user');

    // If email confirmation is required, return early with a special message
    if (!authData.session) {
      throw new Error('VERIFICATION_REQUIRED');
    }

    // User profile will be created by the trigger or in getCurrentUser
    const userData = await this.ensureUserProfile(authData.user.id, email, username, displayName);

    return {
      id: userData.id,
      email: userData.email,
      username: userData.username,
      displayName: userData.display_name,
      avatar: userData.avatar_url,
      emailConfirmed: authData.user.email_confirmed_at !== null,
    };
  }

  async resendVerification(email: string): Promise<void> {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });
    
    if (error) throw error;
  }

  async signIn(email: string, password: string): Promise<AuthUser> {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Failed to sign in');

    // Get user profile
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (userError) throw userError;

    return {
      id: userData.id,
      email: userData.email,
      username: userData.username,
      displayName: userData.display_name,
      avatar: userData.avatar_url,
      emailConfirmed: authData.user.email_confirmed_at !== null,
    };
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return null;

    // Try to get existing user profile
    try {
      const { data: userData, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      // If user profile doesn't exist, create it from auth metadata
      if (error && error.code === 'PGRST116') {
        const username = user.user_metadata?.username || user.email?.split('@')[0] || 'user';
        const displayName = user.user_metadata?.display_name || user.user_metadata?.username || 'User';
        
        try {
          const newUserData = await this.ensureUserProfile(user.id, user.email!, username, displayName);
          return {
            id: newUserData.id,
            email: newUserData.email,
            username: newUserData.username,
            displayName: newUserData.display_name,
            avatar: newUserData.avatar_url,
            emailConfirmed: user.email_confirmed_at !== null,
          };
        } catch (createError) {
          console.error('Failed to create user profile:', createError);
          return null;
        }
      } else if (error) {
        console.error('Error fetching user profile:', error);
        return null;
      }
      
      return {
        id: userData.id,
        email: userData.email,
        username: userData.username,
        displayName: userData.display_name,
        avatar: userData.avatar_url,
        emailConfirmed: user.email_confirmed_at !== null,
      };
      
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  private async ensureUserProfile(userId: string, email: string, username: string, displayName: string) {
    // Check if username is already taken
    const { data: existingUser } = await supabase
      .from('users')
      .select('username')
      .eq('username', username)
      .single();

    let finalUsername = username;
    if (existingUser) {
      // Generate a unique username
      finalUsername = `${username}_${Date.now().toString().slice(-4)}`;
    }

    // Create or update user profile
    const { data: userData, error: userError } = await supabase
      .from('users')
      .upsert({
        id: userId,
        email,
        username: finalUsername,
        display_name: displayName,
      })
      .select()
      .single();

    if (userError) throw userError;
    return userData;
  }
}

export const authService = new AuthService();