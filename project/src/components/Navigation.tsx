import React from 'react';
import { Home, Search, PlusCircle, User, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { NotificationDropdown } from './NotificationDropdown';

interface NavigationProps {
  activeView: 'feed' | 'create' | 'profile' | 'search';
  onViewChange: (view: 'feed' | 'create' | 'profile' | 'search') => void;
  onCreateProfile: () => void;
  onNotificationClick?: (notification: any) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ 
  activeView, 
  onViewChange, 
  onCreateProfile,
  onNotificationClick
}) => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-40">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <Sparkles className="w-8 h-8 text-purple-600" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent">
              Taste Mirror
            </h1>
          </div>

          {/* Navigation Items */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => onViewChange('feed')}
              className={`p-3 rounded-lg transition-colors ${
                activeView === 'feed'
                  ? 'bg-purple-100 text-purple-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Home Feed"
            >
              <Home className="w-5 h-5" />
            </button>

            <button
              onClick={() => onViewChange('search')}
              className={`p-3 rounded-lg transition-colors ${
                activeView === 'search'
                  ? 'bg-purple-100 text-purple-600'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Search"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={onCreateProfile}
              className="p-3 rounded-lg text-purple-600 hover:bg-purple-100 transition-colors"
              title="Create Profile"
            >
              <PlusCircle className="w-5 h-5" />
            </button>

            <NotificationDropdown onNotificationClick={onNotificationClick} />

            {/* User Menu */}
            <div className="relative ml-4">
              <button
                onClick={() => onViewChange('profile')}
                className={`flex items-center space-x-2 p-2 rounded-lg transition-colors ${
                  activeView === 'profile'
                    ? 'bg-purple-100'
                    : 'hover:bg-gray-100'
                }`}
                title="My Profile"
              >
                <img
                  src={user?.avatar || `https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=32&h=32&dpr=2`}
                  alt={user?.displayName}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="text-sm font-medium text-gray-700 hidden md:block">
                  {user?.displayName}
                </span>
              </button>
            </div>

            <button
              onClick={logout}
              className="ml-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};