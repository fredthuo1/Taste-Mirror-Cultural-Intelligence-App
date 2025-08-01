import React from 'react';
import { History, Trash2, Eye } from 'lucide-react';

interface HistoryPanelProps {
  profiles: any[];
  onSelectProfile: (profile: any) => void;
  onClearHistory: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({
  profiles,
  onSelectProfile,
  onClearHistory,
  isOpen,
  onToggle
}) => {
  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-6 right-6 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 transition-colors z-50"
        title="View history"
      >
        <History className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-white shadow-2xl z-50 overflow-hidden">
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="font-semibold text-gray-800 flex items-center">
            <History className="w-4 h-4 mr-2" />
            Profile History
          </h3>
          <button
            onClick={onToggle}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          {profiles.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No profiles yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {profiles.map((profile, index) => (
                <div
                  key={profile.id || index}
                  className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => onSelectProfile(profile)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs text-gray-500">
                      {new Date(profile.generatedAt).toLocaleDateString()}
                    </div>
                    <div className="text-xs text-purple-600 font-medium">
                      {profile.confidence}% match
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 mb-2">
                    {profile.moodTags.slice(0, 2).map((tag: string, tagIndex: number) => (
                      <span
                        key={tagIndex}
                        className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  
                  <p className="text-xs text-gray-600 line-clamp-2">
                    {profile.formData?.preferences.substring(0, 100)}...
                  </p>
                  
                  <div className="flex items-center justify-between mt-2">
                    <button className="text-xs text-purple-600 hover:text-purple-800 flex items-center">
                      <Eye className="w-3 h-3 mr-1" />
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {profiles.length > 0 && (
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={onClearHistory}
              className="w-full text-red-600 hover:text-red-800 text-sm flex items-center justify-center py-2"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Clear History
            </button>
          </div>
        )}
      </div>
    </div>
  );
};