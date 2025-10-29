import React from 'react';
import { LeaderboardEntry } from '../../shared/types/api';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  isLoading: boolean;
  onTimeframeChange: (timeframe: 'daily' | 'weekly' | 'all-time') => void;
  currentTimeframe: 'daily' | 'weekly' | 'all-time';
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  entries,
  isLoading,
  onTimeframeChange,
  currentTimeframe,
}) => {
  // Get rank emoji based on position
  const getRankEmoji = (rank: number): string => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${rank}`;
    }
  };

  // Get accuracy color based on percentage
  const getAccuracyColor = (accuracy: number): string => {
    if (accuracy >= 95) return 'text-green-600';
    if (accuracy >= 90) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Get WPM color based on speed
  const getWpmColor = (wpm: number): string => {
    if (wpm >= 80) return 'text-green-600';
    if (wpm >= 60) return 'text-yellow-600';
    if (wpm >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">🏆 Leaderboard</h2>
        <p className="text-gray-600">Top Reddit typers competing for the crown!</p>
      </div>

      {/* Timeframe Selector */}
      <div className="flex justify-center mb-6">
        <div className="bg-gray-100 rounded-lg p-1">
          {(['daily', 'weekly', 'all-time'] as const).map((timeframe) => (
            <button
              key={timeframe}
              onClick={() => onTimeframeChange(timeframe)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                currentTimeframe === timeframe
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {timeframe === 'daily' ? 'Today' : 
               timeframe === 'weekly' ? 'This Week' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          <span className="ml-3 text-gray-600">Loading leaderboard...</span>
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No scores yet!</h3>
          <p className="text-gray-600">Be the first to complete a typing challenge!</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {/* Table Header */}
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
            <div className="grid grid-cols-12 gap-4 text-sm font-medium text-gray-700">
              <div className="col-span-1">Rank</div>
              <div className="col-span-4">Player</div>
              <div className="col-span-2">WPM</div>
              <div className="col-span-2">Accuracy</div>
              <div className="col-span-2">Score</div>
              <div className="col-span-1">Time</div>
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-200">
            {entries.map((entry, index) => (
              <div 
                key={entry.id} 
                className={`px-6 py-4 hover:bg-gray-50 transition-colors ${
                  index < 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50' : ''
                }`}
              >
                <div className="grid grid-cols-12 gap-4 items-center">
                  {/* Rank */}
                  <div className="col-span-1">
                    <div className="flex items-center">
                      <span className="text-lg font-bold text-gray-800">
                        {getRankEmoji(entry.rank || index + 1)}
                      </span>
                    </div>
                  </div>

                  {/* Player */}
                  <div className="col-span-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-red-600">
                          {entry.displayName.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-800">
                          {entry.username}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(entry.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* WPM */}
                  <div className="col-span-2">
                    <div className={`text-lg font-bold ${getWpmColor(entry.wpm)}`}>
                      {entry.wpm.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-500">words/min</div>
                  </div>

                  {/* Accuracy */}
                  <div className="col-span-2">
                    <div className={`text-lg font-bold ${getAccuracyColor(entry.accuracy)}`}>
                      {entry.accuracy.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500">accuracy</div>
                  </div>

                  {/* Score */}
                  <div className="col-span-2">
                    <div className="text-lg font-bold text-purple-600">
                      {entry.score.toFixed(1)}
                    </div>
                    <div className="text-xs text-gray-500">combined</div>
                  </div>

                  {/* Time */}
                  <div className="col-span-1">
                    <div className="text-sm text-gray-600">
                      {new Date(entry.timestamp).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="mt-6 text-center text-sm text-gray-500">
        <p>
          Score = WPM × Accuracy • Rankings update in real-time • 
          {currentTimeframe === 'daily' ? ' Resets daily' : 
           currentTimeframe === 'weekly' ? ' Resets weekly' : ' All-time records'}
        </p>
      </div>
    </div>
  );
};
