import React, { useState } from 'react';
import { Database, Users, Heart, MessageCircle, UserPlus, RefreshCw, Trash2 } from 'lucide-react';
import { seedUsersAndProfiles, seedInteractions } from '../utils/seedData';
import { supabase } from '../lib/supabase';

export const AdminPanel: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [stats, setStats] = useState({
    users: 0,
    profiles: 0,
    likes: 0,
    comments: 0,
    follows: 0
  });

  const loadStats = async () => {
    try {
      const [usersResult, profilesResult, likesResult, commentsResult, followsResult] = await Promise.all([
        supabase.from('users').select('*', { count: 'exact', head: true }),
        supabase.from('taste_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('likes').select('*', { count: 'exact', head: true }),
        supabase.from('comments').select('*', { count: 'exact', head: true }),
        supabase.from('follows').select('*', { count: 'exact', head: true })
      ]);

      setStats({
        users: usersResult.count || 0,
        profiles: profilesResult.count || 0,
        likes: likesResult.count || 0,
        comments: commentsResult.count || 0,
        follows: followsResult.count || 0
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  React.useEffect(() => {
    loadStats();
  }, []);

  const handleSeedUsers = async () => {
    setLoading(true);
    setProgress('Running database seeding function...');
    
    try {
      // Try to run the existing seeding function from the migration
      const { error } = await supabase.rpc('seed_users_and_profiles');
      
      if (error) {
        // If the function doesn't exist, fall back to TypeScript seeding
        console.log('Database function not found, using TypeScript seeding...');
        await seedUsersAndProfiles(100);
        setProgress('Successfully created 100 users with TypeScript seeding!');
      } else {
        setProgress('Successfully created 100 users with database function!');
      }
      
      await loadStats();
    } catch (error) {
      console.error('Seeding error:', error);
      setProgress(`Error: ${error instanceof Error ? error.message : 'Failed to seed users'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedInteractions = async () => {
    setLoading(true);
    setProgress('Creating interactions (likes, follows, comments)...');
    
    try {
      await seedInteractions();
      setProgress('Successfully created interactions!');
      await loadStats();
    } catch (error) {
      setProgress(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClearData = async () => {
    if (!confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      return;
    }

    setLoading(true);
    setProgress('Clearing all data...');
    
    try {
      // Delete in order to respect foreign key constraints
      await supabase.from('comment_replies').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('comment_likes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('comments').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('likes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('follows').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('notifications').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('taste_profiles').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('users').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      
      setProgress('Successfully cleared all data!');
      await loadStats();
    } catch (error) {
      setProgress(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
          <Database className="w-6 h-6 text-purple-600 mr-2" />
          Admin Panel
        </h2>
        <button
          onClick={loadStats}
          className="p-2 text-gray-500 hover:text-purple-600 transition-colors"
          title="Refresh stats"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-blue-800">{stats.users}</div>
          <div className="text-sm text-blue-600">Users</div>
        </div>
        
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <Database className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-purple-800">{stats.profiles}</div>
          <div className="text-sm text-purple-600">Profiles</div>
        </div>
        
        <div className="bg-red-50 p-4 rounded-lg text-center">
          <Heart className="w-6 h-6 text-red-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-red-800">{stats.likes}</div>
          <div className="text-sm text-red-600">Likes</div>
        </div>
        
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <MessageCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-green-800">{stats.comments}</div>
          <div className="text-sm text-green-600">Comments</div>
        </div>
        
        <div className="bg-orange-50 p-4 rounded-lg text-center">
          <UserPlus className="w-6 h-6 text-orange-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-orange-800">{stats.follows}</div>
          <div className="text-sm text-orange-600">Follows</div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleSeedUsers}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Users className="w-4 h-4 mr-2" />
            Seed 100 Users
          </button>
          
          <button
            onClick={handleSeedInteractions}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            <Heart className="w-4 h-4 mr-2" />
            Seed Interactions
          </button>
          
          <button
            onClick={handleClearData}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All Data
          </button>
        </div>

        {/* Progress */}
        {(loading || progress) && (
          <div className="bg-gray-50 p-4 rounded-lg">
            {loading && (
              <div className="flex items-center mb-2">
                <div className="animate-spin w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full mr-2"></div>
                <span className="text-sm text-gray-600">Processing...</span>
              </div>
            )}
            {progress && (
              <div className="text-sm text-gray-700">{progress}</div>
            )}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
        <h3 className="font-semibold text-yellow-800 mb-2">Instructions:</h3>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>1. Click "Seed 100 Users" to create 100 diverse users with taste profiles</li>
          <li>2. Click "Seed Interactions" to add likes, follows, and comments</li>
          <li>3. Use "Clear All Data" to reset the database (careful!)</li>
          <li>4. Refresh stats to see current database counts</li>
        </ul>
      </div>
    </div>
  );
};