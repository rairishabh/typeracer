import React, { useState, useEffect } from 'react';

interface SplashScreenProps {
  onStartGame: (difficulty: 'easy' | 'medium' | 'hard') => void;
  isLoading: boolean;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onStartGame, isLoading }) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<'easy' | 'medium' | 'hard' | null>(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [typingText, setTypingText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  const demoText = "Ready to race? Let's type!";

  // Typing animation effect
  useEffect(() => {
    if (currentIndex < demoText.length) {
      const timeout = setTimeout(() => {
        setTypingText(prev => prev + demoText[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 100);
      return () => clearTimeout(timeout);
    } else {
      // Reset animation after completion
      const resetTimeout = setTimeout(() => {
        setTypingText('');
        setCurrentIndex(0);
      }, 2000);
      return () => clearTimeout(resetTimeout);
    }
  }, [currentIndex, demoText]);

  // Show animation on mount
  useEffect(() => {
    setShowAnimation(true);
  }, []);

  const handleDifficultySelect = (difficulty: 'easy' | 'medium' | 'hard') => {
    setSelectedDifficulty(difficulty);
    setTimeout(() => onStartGame(difficulty), 300);
  };

  const difficultyOptions = [
    {
      id: 'easy',
      name: 'Easy',
      description: 'Simple words & sentences',
      emoji: '🐰',
      color: 'green',
      gradient: 'from-green-400 to-emerald-500',
      hoverGradient: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800'
    },
    {
      id: 'medium',
      name: 'Medium',
      description: 'Moderate complexity text',
      emoji: '🏃',
      color: 'yellow',
      gradient: 'from-yellow-400 to-orange-500',
      hoverGradient: 'from-yellow-500 to-orange-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-800'
    },
    {
      id: 'hard',
      name: 'Hard',
      description: 'Complex sentences & symbols',
      emoji: '🚀',
      color: 'red',
      gradient: 'from-red-400 to-pink-500',
      hoverGradient: 'from-red-500 to-pink-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800'
    }
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full opacity-20 animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}

        {/* Gradient orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-gradient-to-r from-yellow-400 to-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-gradient-to-r from-green-400 to-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>

      <div className={`relative z-10 flex flex-col items-center justify-center min-h-screen p-6 transition-all duration-1000 ${showAnimation ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>

        {/* Main Logo Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-full blur-lg opacity-50 animate-pulse"></div>
              <div className="relative w-20 h-20 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center text-3xl animate-bounce">
                ⚡
              </div>
            </div>
            <div className="ml-6">
              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-white via-red-200 to-orange-200 bg-clip-text text-transparent animate-pulse">
                TypeRacer
              </h1>
              <div className="text-red-400 text-lg font-medium">Reddit Edition</div>
            </div>
          </div>

          {/* Typing Animation Demo */}
          <div className="mb-6">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-4 border border-gray-600/30">
              <div className="text-gray-400 text-sm mb-2">Live Demo:</div>
              <div className="font-mono text-xl text-white min-h-[28px]">
                {typingText}
                <span className="animate-pulse text-red-400">|</span>
              </div>
            </div>
          </div>

          <p className="text-xl text-gray-300 mb-3 max-w-2xl">
            🏆 Compete with Redditors worldwide in the ultimate typing challenge!
          </p>
          <p className="text-gray-400 max-w-xl">
            Test your speed, improve your accuracy, and climb the global leaderboard
          </p>
        </div>

        {/* Interactive Difficulty Selection */}
        <div className="w-full max-w-2xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">
            Choose Your Challenge
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {difficultyOptions.map((option, index) => (
              <button
                key={option.id}
                onClick={() => handleDifficultySelect(option.id as 'easy' | 'medium' | 'hard')}
                disabled={isLoading}
                className={`group relative overflow-hidden rounded-xl p-6 transition-all duration-300 transform hover:scale-105 hover:-translate-y-2 disabled:opacity-50 disabled:cursor-not-allowed ${selectedDifficulty === option.id ? 'scale-105 -translate-y-2' : ''
                  }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${option.gradient} opacity-90 group-hover:opacity-100 transition-opacity`}></div>

                {/* Hover effect overlay */}
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                {/* Content */}
                <div className="relative z-10 text-center">
                  <div className="text-4xl mb-3 animate-bounce group-hover:animate-pulse">
                    {option.emoji}
                  </div>
                  <div className="text-xl font-bold text-white mb-2">
                    {option.name}
                  </div>
                  <div className="text-sm text-white/90">
                    {option.description}
                  </div>

                  {/* Selection indicator */}
                  {selectedDifficulty === option.id && (
                    <div className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                    </div>
                  )}
                </div>

                {/* Shine effect */}
                <div className="absolute inset-0 -top-2 -left-2 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 group-hover:animate-shine"></div>
              </button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center space-y-4 text-white">
            <div className="relative">
              <div className="w-12 h-12 border-4 border-red-500/30 border-t-red-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-12 h-12 border-4 border-transparent border-t-orange-500 rounded-full animate-spin animate-reverse"></div>
            </div>
            <div className="text-lg font-medium animate-pulse">
              Preparing your challenge...
            </div>
          </div>
        )}

        {/* Feature Highlights */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl">
          {[
            { icon: '⚡', title: 'Real-time WPM', desc: 'Live speed tracking' },
            { icon: '🎯', title: 'Precision Mode', desc: 'Accuracy analysis' },
            { icon: '🏆', title: 'Global Ranks', desc: 'Compete worldwide' },
            { icon: '📊', title: 'Progress Stats', desc: 'Track improvement' }
          ].map((feature, index) => (
            <div
              key={index}
              className="group text-center p-4 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="text-3xl mb-2 group-hover:animate-bounce">
                {feature.icon}
              </div>
              <div className="text-white font-semibold mb-1">
                {feature.title}
              </div>
              <div className="text-gray-400 text-sm">
                {feature.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        @keyframes shine {
          0% { transform: translateX(-100%) skewX(-12deg); }
          100% { transform: translateX(200%) skewX(-12deg); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-shine {
          animation: shine 1.5s ease-in-out;
        }
        .animate-reverse {
          animation-direction: reverse;
        }
      `}</style>
    </div>
  );
};
