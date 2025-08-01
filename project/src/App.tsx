import React, { useState, useEffect } from 'react';
import { Sparkles, MapPin, Coffee, Heart, Compass, Music, Settings, RefreshCw, Users } from 'lucide-react';
import { TasteProfile, FormData, ValidationErrors, GenerationOptions } from './types';
import { FormInput } from './components/FormInput';
import { ProfileDisplay } from './components/ProfileDisplay';
import { LoadingState } from './components/LoadingState';
import { HistoryPanel } from './components/HistoryPanel';
import { AuthModal } from './components/AuthModal';
import { Navigation } from './components/Navigation';
import { SocialFeed } from './components/SocialFeed';
import { UserProfile } from './components/UserProfile';
import { SearchView } from './components/SearchView';
import { EmailVerificationBanner } from './components/EmailVerificationBanner';
import { AdminPanel } from './components/AdminPanel';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthCallback } from './components/AuthCallback';
import { validateForm, hasErrors } from './utils/validation';
import { generateTasteProfile } from './utils/profileGenerator';
import { profileService } from './services/profileService';
import { saveFormData, getFormData, clearAllData } from './utils/storage';

function AppContent() {
  const [formData, setFormData] = useState<FormData>({
    location: '',
    preferences: '',
    businessDescription: ''
  });
  
  const [profile, setProfile] = useState<TasteProfile | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStage, setLoadingStage] = useState<'analyzing' | 'generating' | 'finalizing'>('analyzing');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [showHistory, setShowHistory] = useState(false);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [currentView, setCurrentView] = useState<'feed' | 'create' | 'profile' | 'search' | 'admin'>('feed');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [profileTitle, setProfileTitle] = useState('');
  const [profileDescription, setProfileDescription] = useState('');
  const [showVerificationBanner, setShowVerificationBanner] = useState(true);
  const [generationOptions, setGenerationOptions] = useState<GenerationOptions>({
    creativity: 'balanced',
    focus: 'broad',
  });

  const { user, loading: authLoading } = useAuth();

  // Handle auth callback route
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/auth/callback') {
      // Don't render the main app, let AuthCallback handle it
      return;
    }
  }, []);

  // Render auth callback component if on callback route
  if (window.location.pathname === '/auth/callback') {
    return <AuthCallback />;
  }

  // Load saved data on mount
  useEffect(() => {
    try {
      const savedFormData = getFormData();
      if (savedFormData) {
        setFormData(savedFormData);
      }
    } catch (error) {
      console.warn('Failed to load saved form data:', error);
    }
    loadUserProfiles();
  }, []);

  const loadUserProfiles = async () => {
    if (!user) {
      setProfiles([]);
      return;
    }
    try {
      const userProfiles = await profileService.getUserProfiles(user.id);
      setProfiles(userProfiles);
    } catch (error) {
      console.error('Failed to load user profiles:', error);
      // Don't clear profiles on error, keep existing ones
      console.warn('Keeping existing profiles due to load error');
    }
  };

  // Auto-save form data
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (formData.preferences.trim()) {
        saveFormData(formData);
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [formData]);

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const generateProfile = async () => {
    const validationErrors = validateForm(formData);
    
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }
    
    setIsGenerating(true);
    setErrors({});
    
    try {
      // Simulate multi-stage generation
      setLoadingStage('analyzing');
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setLoadingStage('generating');
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setLoadingStage('finalizing');
      
      const newProfile = await generateTasteProfile(formData, generationOptions);
      
      // Save to database if user is logged in
      if (user) {
        try {
          await profileService.createProfile(
            user.id,
            profileTitle || 'My Taste Profile',
            profileDescription || null,
            newProfile,
            formData,
            true
          );
          await loadUserProfiles();
        } catch (error) {
          console.error('Failed to save profile:', error);
        }
      }
      
      setProfile(newProfile);
      
    } catch (error) {
      console.error('Failed to generate profile:', error);
      setErrors({ preferences: 'Failed to generate profile. Please try again.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    generateProfile();
  };

  const handleSelectProfile = (selectedProfile: any) => {
    setProfile(selectedProfile);
    setFormData(selectedProfile.formData || selectedProfile.form_data);
    setShowHistory(false);
  };

  const handleClearHistory = () => {
    // Only clear local storage, not database profiles
    clearAllData(); 
    setProfiles([]);
    setShowHistory(false);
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
          } catch (clipboardError) {
            console.log('Clipboard failed:', clipboardError);
          }
        }
      }
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      } catch (error) {
        console.log('Clipboard failed:', error);
      }
    }
  };

  const handleDownload = () => {
    if (!profile) return;
    
    const profileData = {
      ...profile,
      formData
    };
    
    const dataStr = JSON.stringify(profileData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `taste-mirror-profile-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setFormData({ location: '', preferences: '', businessDescription: '' });
    setProfile(null);
    setProfileTitle('');
    setProfileDescription('');
    setErrors({});
  };

  const handleCreateProfile = () => {
    setCurrentView('create');
    setSelectedUserId(null);
  };

  const handleUserClick = (userId: string) => {
    setSelectedUserId(userId);
    setCurrentView('profile');
  };

  const handleNotificationClick = (notification: any) => {
    // Handle different notification types
    switch (notification.type) {
      case 'like':
      case 'comment':
        // Navigate to the profile that was liked/commented on
        if (notification.entityType === 'profile') {
          // For now, just go to feed - could implement direct profile navigation
          setCurrentView('feed');
        }
        break;
      case 'follow':
        // Navigate to the user who followed
        handleUserClick(notification.actorId);
        break;
      case 'reply':
        // Navigate to the comment thread
        setCurrentView('feed');
        break;
      default:
        setCurrentView('feed');
    }
  };

  const handleViewChange = (view: 'feed' | 'create' | 'profile' | 'search') => {
    setCurrentView(view);
    if (view === 'profile' && !selectedUserId) {
      setSelectedUserId(user?.id || null);
    }
    if (view !== 'profile') {
      setSelectedUserId(null);
    }
    // Clear any existing profile when switching views
    if (view === 'create') {
      setProfile(null);
      setErrors({});
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-orange-50">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <Sparkles className="w-12 h-12 text-purple-600 mr-3" />
              <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-orange-500 bg-clip-text text-transparent">
                Taste Mirror
              </h1>
            </div>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
              Discover your cultural identity and connect with like-minded souls through the lens of your personal tastes and preferences
            </p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="bg-gradient-to-r from-purple-600 to-orange-500 text-white font-semibold px-8 py-4 rounded-lg hover:from-purple-700 hover:to-orange-600 transition-all duration-200 text-lg"
            >
              Join the Community
            </button>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Discover Yourself</h3>
              <p className="text-gray-600">Create poetic profiles that reflect your unique cultural identity and aesthetic preferences</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Connect with Others</h3>
              <p className="text-gray-600">Find and follow people who share your taste in music, art, literature, and lifestyle</p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Compass className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Explore Culture</h3>
              <p className="text-gray-600">Discover new books, films, music, and places recommended by your cultural community</p>
            </div>
          </div>
          
          {/* Admin Panel for Development */}
          <div className="mt-12">
            <AdminPanel />
          </div>
        </div>

        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-orange-50">
      <Navigation
        activeView={currentView}
        onViewChange={handleViewChange}
        onCreateProfile={handleCreateProfile}
        onNotificationClick={handleNotificationClick}
      />

      <div className="container mx-auto px-4 py-8">
        {/* Email Verification Banner */}
        {user && !user.emailConfirmed && showVerificationBanner && (
          <EmailVerificationBanner
            userEmail={user.email}
            onDismiss={() => setShowVerificationBanner(false)}
          />
        )}

        {currentView === 'feed' && (
          <SocialFeed onUserClick={handleUserClick} />
        )}

        {currentView === 'search' && (
          <SearchView onUserClick={handleUserClick} />
        )}
        
        {currentView === 'admin' && (
          <AdminPanel />
        )}

        {currentView === 'profile' && selectedUserId && (
          <UserProfile
            userId={selectedUserId}
            onBack={() => setCurrentView('feed')}
            onUserClick={handleUserClick}
          />
        )}

        {currentView === 'create' && (
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8">
            {/* Input Form */}
            <div className="bg-white rounded-2xl shadow-lg p-8 h-fit">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
                <Heart className="w-6 h-6 text-red-500 mr-2" />
                Create Your Taste Profile
              </h2>
              
              {/* Settings Panel */}
              {showSettings && (
                <div className="mb-6 bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-4">Generation Settings</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Creativity Level
                      </label>
                      <select
                        value={generationOptions.creativity}
                        onChange={(e) => setGenerationOptions(prev => ({ 
                          ...prev, 
                          creativity: e.target.value as any 
                        }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="conservative">Conservative</option>
                        <option value="balanced">Balanced</option>
                        <option value="creative">Creative</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Profile Visibility
                      </label>
                      <select
                        defaultValue="public"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="public">Public (visible to everyone)</option>
                        <option value="private">Private (only you can see)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Focus Type
                      </label>
                      <select
                        value={generationOptions.focus}
                        onChange={(e) => setGenerationOptions(prev => ({ 
                          ...prev, 
                          focus: e.target.value as any 
                        }))}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="broad">Broad Spectrum</option>
                        <option value="specific">Specific & Focused</option>
                      </select>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setShowSettings(false)}
                    className="mt-4 w-full text-sm text-purple-600 hover:text-purple-800"
                  >
                    Close Settings
                  </button>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {user && (
                  <>
                    <FormInput
                      label="Profile Title"
                      icon={Heart}
                      value={profileTitle}
                      onChange={setProfileTitle}
                      placeholder="Give your taste profile a name (e.g., 'My Autumn Aesthetic')"
                      maxLength={100}
                    />

                    <FormInput
                      label="Profile Description (Optional)"
                      icon={Heart}
                      value={profileDescription}
                      onChange={setProfileDescription}
                      placeholder="Add a short description of this taste profile"
                      type="textarea"
                      rows={2}
                      maxLength={200}
                    />
                  </>
                )}

                <FormInput
                  label="Your Location (Optional)"
                  icon={MapPin}
                  value={formData.location}
                  onChange={(value) => updateFormData('location', value)}
                  placeholder="e.g., Brooklyn, NY or Tokyo, Japan"
                  error={errors.location}
                  maxLength={100}
                />

                <FormInput
                  label="Your Cultural Preferences"
                  icon={Music}
                  value={formData.preferences}
                  onChange={(value) => updateFormData('preferences', value)}
                  placeholder="Describe what you love... music genres, films, books, food, fashion styles, travel destinations, art, or anything that speaks to you culturally"
                  type="textarea"
                  rows={6}
                  required
                  error={errors.preferences}
                  maxLength={2000}
                />

                <FormInput
                  label="Nearby Business Vibe (Optional)"
                  icon={Coffee}
                  value={formData.businessDescription}
                  onChange={(value) => updateFormData('businessDescription', value)}
                  placeholder="Describe a local café, bookstore, restaurant, or other business you love - its atmosphere, aesthetic, and vibe"
                  type="textarea"
                  rows={3}
                  error={errors.businessDescription}
                  maxLength={1000}
                />

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setShowSettings(!showSettings)}
                    className="text-gray-500 hover:text-purple-600 transition-colors flex items-center"
                  >
                    <Settings className="w-4 h-4 mr-1" />
                    Settings
                  </button>
                  
                  {profile && (
                    <button
                      type="button"
                      onClick={handleReset}
                      className="text-gray-500 hover:text-purple-600 transition-colors flex items-center"
                    >
                      <RefreshCw className="w-4 h-4 mr-1" />
                      Reset
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!formData.preferences.trim() || isGenerating}
                  className="w-full bg-gradient-to-r from-purple-600 to-orange-500 text-white font-semibold py-4 rounded-lg hover:from-purple-700 hover:to-orange-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                      Generating Your Profile...
                    </>
                  ) : (
                    <>
                      <Compass className="w-5 h-5 mr-2" />
                      Create My Taste Mirror
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Results */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              {isGenerating ? (
                <LoadingState stage={loadingStage} />
              ) : profile ? (
                <ProfileDisplay 
                  profile={profile} 
                  currentProfile={{ tasteProfile: profile, formData }}
                  onShare={handleShare}
                  onDownload={handleDownload}
                  onUserClick={handleUserClick}
                />
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gradient-to-r from-purple-100 to-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Ready to Discover Yourself?</h3>
                  <p className="text-gray-600 leading-relaxed">
                    Share your cultural preferences and we'll create a poetic reflection of your taste identity
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* History Panel - only show in create view */}
      {currentView === 'create' && (
        <HistoryPanel
          profiles={profiles}
          onSelectProfile={handleSelectProfile}
          onClearHistory={handleClearHistory}
          isOpen={showHistory}
          onToggle={() => setShowHistory(!showHistory)}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;