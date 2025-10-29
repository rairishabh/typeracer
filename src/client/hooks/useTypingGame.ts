import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  GameSession, 
  GameText, 
  TypingStats, 
  LeaderboardEntry,
  StartGameRequest,
  SubmitGameRequest
} from '../../shared/types/api';

// API base URL - in production this would be the actual server URL
const API_BASE = '/api/typing-game';

export interface UseTypingGameReturn {
  // Game state
  gameSession: GameSession | null;
  gameText: GameText | null;
  isPlaying: boolean;
  isFinished: boolean;
  currentInput: string;
  
  // Stats
  stats: TypingStats | null;
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number;
  
  // Leaderboard
  leaderboard: LeaderboardEntry[];
  isLoadingLeaderboard: boolean;
  
  // Actions
  startGame: (difficulty?: 'easy' | 'medium' | 'hard') => Promise<void>;
  updateInput: (input: string) => void;
  submitGame: () => Promise<void>;
  resetGame: () => void;
  loadLeaderboard: (timeframe?: 'daily' | 'weekly' | 'all-time') => Promise<void>;
  
  // UI state
  isLoading: boolean;
  error: string | null;
}

export const useTypingGame = (): UseTypingGameReturn => {
  // Game state
  const [gameSession, setGameSession] = useState<GameSession | null>(null);
  const [gameText, setGameText] = useState<GameText | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [currentInput, setCurrentInput] = useState('');
  
  // Stats
  const [stats, setStats] = useState<TypingStats | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [errors, setErrors] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  
  // Leaderboard
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoadingLeaderboard, setIsLoadingLeaderboard] = useState(false);
  
  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Refs for timer
  const startTimeRef = useRef<Date | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate live stats during typing
  const calculateLiveStats = useCallback(() => {
    if (!gameText || !startTimeRef.current) return;
    
    const now = new Date();
    const elapsed = (now.getTime() - startTimeRef.current.getTime()) / 1000;
    setTimeElapsed(elapsed);
    
    if (currentInput.length > 0) {
      // Calculate WPM
      const wordsTyped = currentInput.length / 5;
      const minutes = elapsed / 60;
      const currentWpm = minutes > 0 ? wordsTyped / minutes : 0;
      setWpm(Math.round(currentWpm * 100) / 100);
      
      // Calculate accuracy
      let correctChars = 0;
      const minLength = Math.min(gameText.content.length, currentInput.length);
      for (let i = 0; i < minLength; i++) {
        if (gameText.content[i] === currentInput[i]) {
          correctChars++;
        }
      }
      const currentAccuracy = gameText.content.length > 0 
        ? (correctChars / gameText.content.length) * 100 
        : 0;
      setAccuracy(Math.round(currentAccuracy * 100) / 100);
      
      // Calculate errors
      let errorCount = 0;
      for (let i = 0; i < minLength; i++) {
        if (gameText.content[i] !== currentInput[i]) {
          errorCount++;
        }
      }
      errorCount += Math.abs(gameText.content.length - currentInput.length);
      setErrors(errorCount);
    }
  }, [gameText, currentInput]);

  // Start timer when game starts
  useEffect(() => {
    if (isPlaying && startTimeRef.current) {
      timerRef.current = setInterval(calculateLiveStats, 100); // Update every 100ms
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, calculateLiveStats]);

  // Start a new game
  const startGame = useCallback(async (difficulty?: 'easy' | 'medium' | 'hard') => {
    setIsLoading(true);
    setError(null);
    
    try {
      const request: StartGameRequest = { difficulty };
      const response = await fetch(`${API_BASE}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });
      
      if (!response.ok) {
        throw new Error('Failed to start game');
      }
      
      const data = await response.json();
      setGameSession(data.gameSession);
      setGameText(data.gameText);
      setIsPlaying(true);
      setIsFinished(false);
      setCurrentInput('');
      setWpm(0);
      setAccuracy(0);
      setErrors(0);
      setTimeElapsed(0);
      setStats(null);
      startTimeRef.current = new Date();
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start game');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update input during typing
  const updateInput = useCallback((input: string) => {
    if (!isPlaying || isFinished) return;
    setCurrentInput(input);
  }, [isPlaying, isFinished]);

  // Submit completed game
  const submitGame = useCallback(async () => {
    if (!gameSession || !isPlaying) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const request: SubmitGameRequest = {
        gameSessionId: gameSession.id,
        typedText: currentInput,
        endTime: new Date(),
      };
      
      const response = await fetch(`${API_BASE}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });
      
      if (!response.ok) {
        throw new Error('Failed to submit game');
      }
      
      const data = await response.json();
      setIsPlaying(false);
      setIsFinished(true);
      
      // Update final stats
      if (data.gameSession) {
        setWpm(data.gameSession.wpm);
        setAccuracy(data.gameSession.accuracy);
        setErrors(data.gameSession.errors);
      }
      
      // Reload leaderboard to show updated rankings
      await loadLeaderboard();
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit game');
    } finally {
      setIsLoading(false);
    }
  }, [gameSession, currentInput, isPlaying]);

  // Reset game state
  const resetGame = useCallback(() => {
    setGameSession(null);
    setGameText(null);
    setIsPlaying(false);
    setIsFinished(false);
    setCurrentInput('');
    setWpm(0);
    setAccuracy(0);
    setErrors(0);
    setTimeElapsed(0);
    setStats(null);
    setError(null);
    startTimeRef.current = null;
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Load leaderboard
  const loadLeaderboard = useCallback(async (timeframe: 'daily' | 'weekly' | 'all-time' = 'all-time') => {
    setIsLoadingLeaderboard(true);
    
    try {
      const response = await fetch(`${API_BASE}/leaderboard?timeframe=${timeframe}&limit=10`);
      
      if (!response.ok) {
        throw new Error('Failed to load leaderboard');
      }
      
      const data = await response.json();
      setLeaderboard(data.entries || []);
      
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    } finally {
      setIsLoadingLeaderboard(false);
    }
  }, []);

  // Load leaderboard on mount
  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  return {
    // Game state
    gameSession,
    gameText,
    isPlaying,
    isFinished,
    currentInput,
    
    // Stats
    stats,
    wpm,
    accuracy,
    errors,
    timeElapsed,
    
    // Leaderboard
    leaderboard,
    isLoadingLeaderboard,
    
    // Actions
    startGame,
    updateInput,
    submitGame,
    resetGame,
    loadLeaderboard,
    
    // UI state
    isLoading,
    error,
  };
};
