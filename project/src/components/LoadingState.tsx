import React from 'react';
import { Sparkles, Brain, Palette, Globe } from 'lucide-react';

interface LoadingStateProps {
  stage: 'analyzing' | 'generating' | 'finalizing';
}

export const LoadingState: React.FC<LoadingStateProps> = ({ stage }) => {
  const stages = {
    analyzing: {
      icon: Brain,
      title: 'Analyzing with Qloo AI™',
      description: 'Processing your cultural preferences through Qloo\'s Taste Intelligence...'
    },
    generating: {
      icon: Palette,
      title: 'Generating Recommendations',
      description: 'Qloo AI™ is finding your perfect cultural matches and local recommendations...'
    },
    finalizing: {
      icon: Globe,
      title: 'Personalizing Your Mirror',
      description: 'Crafting your poetic taste profile with Qloo\'s cultural intelligence...'
    }
  };

  const currentStage = stages[stage];
  const Icon = currentStage.icon;

  return (
    <div className="text-center py-12">
      <div className="relative mb-6">
        <div className="w-20 h-20 bg-gradient-to-r from-purple-100 to-orange-100 rounded-full flex items-center justify-center mx-auto">
          <Icon className="w-10 h-10 text-purple-600 animate-pulse" />
        </div>
        <div className="absolute inset-0 w-20 h-20 mx-auto rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin"></div>
      </div>
      
      <h3 className="text-xl font-semibold text-gray-800 mb-2 flex items-center justify-center">
        <Sparkles className="w-5 h-5 mr-2 text-purple-600" />
        {currentStage.title}
      </h3>
      
      <p className="text-gray-600 leading-relaxed max-w-md mx-auto">
        {currentStage.description}
      </p>
      
      <div className="mt-6 flex justify-center space-x-2">
        {Object.keys(stages).map((stageKey, index) => (
          <div
            key={stageKey}
            className={`w-2 h-2 rounded-full transition-colors duration-300 ${
              stageKey === stage ? 'bg-purple-600' : 
              Object.keys(stages).indexOf(stageKey) < Object.keys(stages).indexOf(stage) 
                ? 'bg-purple-400' : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};