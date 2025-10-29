import React, { useEffect, useRef } from 'react';
import { GameText } from '../../shared/types/api';

interface TypingAreaProps {
  gameText: GameText;
  currentInput: string;
  onInputChange: (input: string) => void;
  isPlaying: boolean;
  isFinished: boolean;
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  onSubmit: () => void;
  onReset: () => void;
}

export const TypingArea: React.FC<TypingAreaProps> = ({
  gameText,
  currentInput,
  onInputChange,
  isPlaying,
  isFinished,
  wpm,
  accuracy,
  errors,
  timeElapsed,
  onSubmit,
  onReset,
}) => {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Focus input when game starts
  useEffect(() => {
    if (isPlaying && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isPlaying]);

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isPlaying || isFinished) return;
    onInputChange(e.target.value);
  };

  // Handle key press for submit
  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.ctrlKey && isPlaying && !isFinished) {
      onSubmit();
    }
  };

  // Render text with highlighting
  const renderTextWithHighlighting = () => {
    if (!gameText) return null;

    const text = gameText.content;
    const input = currentInput;
    const maxLength = Math.max(text.length, input.length);

    return (
      <div className="text-lg leading-relaxed font-mono">
        {Array.from({ length: maxLength }, (_, i) => {
          const originalChar = text[i] || '';
          const typedChar = input[i] || '';
          const isCorrect = originalChar === typedChar;
          const isCurrent = i === input.length;
          const isTyped = i < input.length;

          let className = 'inline-block px-0.5 py-0.5 rounded-sm ';
          
          if (isCurrent && isPlaying) {
            className += 'bg-yellow-200 border-b-2 border-yellow-400 animate-pulse';
          } else if (isTyped) {
            className += isCorrect 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800';
          } else {
            className += 'text-gray-600';
          }

          return (
            <span key={i} className={className}>
              {originalChar || ' '}
            </span>
          );
        })}
      </div>
    );
  };

  // Format time display
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      {/* Stats Bar */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">{wpm.toFixed(1)}</div>
            <div className="text-sm text-gray-600">WPM</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">{accuracy.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">Accuracy</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-red-600">{errors}</div>
            <div className="text-sm text-gray-600">Errors</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">{formatTime(timeElapsed)}</div>
            <div className="text-sm text-gray-600">Time</div>
          </div>
        </div>
      </div>

      {/* Game Text Display */}
      <div className="bg-gray-50 rounded-lg p-6 mb-6 min-h-[200px]">
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold text-gray-800">
              {gameText.category} - {gameText.difficulty.toUpperCase()}
            </h3>
            <div className="text-sm text-gray-500">
              {gameText.wordCount} words • {gameText.characterCount} characters
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded border p-4 min-h-[120px]">
          {renderTextWithHighlighting()}
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-4">
          <label htmlFor="typing-input" className="block text-sm font-medium text-gray-700 mb-2">
            Type the text above:
          </label>
          <textarea
            ref={inputRef}
            id="typing-input"
            value={currentInput}
            onChange={handleInputChange}
            onKeyDown={handleKeyPress}
            disabled={!isPlaying || isFinished}
            placeholder={isPlaying ? "Start typing..." : "Click a difficulty to begin"}
            className="w-full h-32 p-4 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-red-500 focus:border-red-500 disabled:bg-gray-100 disabled:cursor-not-allowed font-mono text-lg"
          />
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Progress</span>
            <span>{Math.round((currentInput.length / gameText.characterCount) * 100)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-red-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(currentInput.length / gameText.characterCount) * 100}%` }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          {!isFinished ? (
            <button
              onClick={onSubmit}
              disabled={!isPlaying || currentInput.length === 0}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Submit Game (Ctrl+Enter)
            </button>
          ) : (
            <button
              onClick={onReset}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Play Again
            </button>
          )}
          
          <button
            onClick={onReset}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {isFinished ? 'New Game' : 'Reset'}
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-4 text-sm text-gray-500 text-center">
          {isPlaying && !isFinished && (
            <p>Press <kbd className="px-2 py-1 bg-gray-200 rounded">Ctrl+Enter</kbd> to submit when finished</p>
          )}
          {!isPlaying && !isFinished && (
            <p>Choose a difficulty level above to start typing!</p>
          )}
        </div>
      </div>
    </div>
  );
};
