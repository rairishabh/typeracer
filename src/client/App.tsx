import React, { useState } from 'react';
import { navigateTo } from '@devvit/web/client';
import { useTypingGame } from './hooks/useTypingGame';
import { SplashScreen } from './components/SplashScreen';
import { TypingArea } from './components/TypingArea';
import { Leaderboard } from './components/Leaderboard';

export const App = () => {
  const [currentTimeframe, setCurrentTimeframe] = useState<'daily' | 'weekly' | 'all-time'>('all-time');
  
  const {
    gameSession,
    gameText,
    isPlaying,
    isFinished,
    currentInput,
    wpm,
    accuracy,
    errors,
    timeElapsed,
    leaderboard,
    isLoadingLeaderboard,
    startGame,
    updateInput,
    submitGame,
    resetGame,
    loadLeaderboard,
    isLoading,
    error,
  } = useTypingGame();

  // Handle timeframe change
  const handleTimeframeChange = async (timeframe: 'daily' | 'weekly' | 'all-time') => {
    setCurrentTimeframe(timeframe);
    await loadLeaderboard(timeframe);
  };

  // Show splash screen when not playing
  if (!isPlaying && !isFinished) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SplashScreen 
          onStartGame={startGame} 
          isLoading={isLoading}
        />
        
        {/* Leaderboard Section */}
        <div className="bg-white">
          <Leaderboard
            entries={leaderboard}
            isLoading={isLoadingLeaderboard}
            onTimeframeChange={handleTimeframeChange}
            currentTimeframe={currentTimeframe}
          />
        </div>

        {/* Footer */}
        <footer className="bg-gray-800 text-white py-8">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <div className="flex justify-center space-x-6 mb-4">
              <button
                className="hover:text-red-400 transition-colors"
                onClick={() => navigateTo('https://developers.reddit.com/docs')}
              >
                Docs
              </button>
              <span className="text-gray-400">|</span>
              <button
                className="hover:text-red-400 transition-colors"
                onClick={() => navigateTo('https://www.reddit.com/r/Devvit')}
              >
                r/Devvit
              </button>
              <span className="text-gray-400">|</span>
              <button
                className="hover:text-red-400 transition-colors"
                onClick={() => navigateTo('https://discord.com/invite/R7yu2wh9Qz')}
              >
                Discord
              </button>
            </div>
            <p className="text-sm text-gray-400">
              Reddit TypeRacer - Built with Devvit Web
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // Show typing area when playing or finished
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mx-4 mt-4">
          <div className="flex items-center">
            <span className="text-xl mr-2">⚠️</span>
            <span>{error}</span>
            <button 
              onClick={() => window.location.reload()}
              className="ml-auto text-red-600 hover:text-red-800 underline"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Typing Game Area */}
      {gameText && (
        <TypingArea
          gameText={gameText}
          currentInput={currentInput}
          onInputChange={updateInput}
          isPlaying={isPlaying}
          isFinished={isFinished}
          wpm={wpm}
          accuracy={accuracy}
          errors={errors}
          timeElapsed={timeElapsed}
          onSubmit={submitGame}
          onReset={resetGame}
        />
      )}

      {/* Results Summary (shown when finished) */}
      {isFinished && (
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">🎉 Game Complete!</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="text-3xl font-bold text-blue-600">{wpm.toFixed(1)}</div>
                <div className="text-blue-800">Words Per Minute</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <div className="text-3xl font-bold text-green-600">{accuracy.toFixed(1)}%</div>
                <div className="text-green-800">Accuracy</div>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <div className="text-3xl font-bold text-purple-600">{(wpm * accuracy / 100).toFixed(1)}</div>
                <div className="text-purple-800">Combined Score</div>
              </div>
            </div>
            <p className="text-gray-600 mb-4">
              Your score has been submitted to the leaderboard!
            </p>
            <button
              onClick={resetGame}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Play Again
            </button>
          </div>
        </div>
      )}

      {/* Leaderboard (shown when finished) */}
      {isFinished && (
        <div className="bg-white">
          <Leaderboard
            entries={leaderboard}
            isLoading={isLoadingLeaderboard}
            onTimeframeChange={handleTimeframeChange}
            currentTimeframe={currentTimeframe}
          />
        </div>
      )}
    </div>
  );
};
