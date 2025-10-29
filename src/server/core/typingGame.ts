import { Devvit } from '@devvit/web';
import { 
  Player, 
  GameSession, 
  LeaderboardEntry, 
  TypingStats, 
  GameText,
  SubmitGameRequest,
  SubmitGameResponse,
  GetLeaderboardRequest,
  GetLeaderboardResponse,
  StartGameRequest,
  StartGameResponse
} from '../../shared/types/api';

// Sample game texts with different difficulty levels
const GAME_TEXTS: GameText[] = [
  {
    id: 'easy-1',
    content: 'The quick brown fox jumps over the lazy dog. This is a simple sentence for beginners.',
    difficulty: 'easy',
    wordCount: 16,
    characterCount: 89,
    category: 'Classic'
  },
  {
    id: 'easy-2',
    content: 'Reddit is a social news aggregation, web content rating, and discussion website.',
    difficulty: 'easy',
    wordCount: 13,
    characterCount: 95,
    category: 'Technology'
  },
  {
    id: 'medium-1',
    content: 'The art of programming is the art of organizing complexity, of mastering multitude and avoiding its chaos.',
    difficulty: 'medium',
    wordCount: 19,
    characterCount: 120,
    category: 'Programming'
  },
  {
    id: 'medium-2',
    content: 'In the realm of artificial intelligence, machine learning algorithms continue to evolve and reshape our digital landscape.',
    difficulty: 'medium',
    wordCount: 18,
    characterCount: 130,
    category: 'Technology'
  },
  {
    id: 'hard-1',
    content: 'The fundamental theorem of calculus establishes the relationship between differentiation and integration, providing a cornerstone for mathematical analysis.',
    difficulty: 'hard',
    wordCount: 24,
    characterCount: 160,
    category: 'Mathematics'
  },
  {
    id: 'hard-2',
    content: 'Quantum computing represents a paradigm shift in computational capabilities, leveraging quantum mechanical phenomena to process information in fundamentally new ways.',
    difficulty: 'hard',
    wordCount: 22,
    characterCount: 155,
    category: 'Science'
  }
];

// Pure functions for calculating typing statistics
export class TypingCalculator {
  /**
   * Calculate Words Per Minute (WPM)
   * Standard formula: (characters typed / 5) / (time in minutes)
   * The 5 characters per word is the standard typing test measurement
   */
  static calculateWPM(charactersTyped: number, timeInSeconds: number): number {
    if (timeInSeconds <= 0) return 0;
    const timeInMinutes = timeInSeconds / 60;
    const wordsTyped = charactersTyped / 5;
    return Math.round((wordsTyped / timeInMinutes) * 100) / 100;
  }

  /**
   * Calculate accuracy percentage
   * Formula: (correct characters / total characters) * 100
   */
  static calculateAccuracy(originalText: string, typedText: string): number {
    if (originalText.length === 0) return 0;
    
    let correctCharacters = 0;
    const minLength = Math.min(originalText.length, typedText.length);
    
    for (let i = 0; i < minLength; i++) {
      if (originalText[i] === typedText[i]) {
        correctCharacters++;
      }
    }
    
    return Math.round((correctCharacters / originalText.length) * 10000) / 100; // 2 decimal places
  }

  /**
   * Count the number of errors in typed text
   */
  static countErrors(originalText: string, typedText: string): number {
    let errors = 0;
    const minLength = Math.min(originalText.length, typedText.length);
    
    for (let i = 0; i < minLength; i++) {
      if (originalText[i] !== typedText[i]) {
        errors++;
      }
    }
    
    // Add errors for extra characters or missing characters
    errors += Math.abs(originalText.length - typedText.length);
    
    return errors;
  }

  /**
   * Calculate combined score for leaderboard ranking
   * Formula: WPM * (accuracy / 100)
   * This ensures both speed and accuracy are important
   */
  static calculateScore(wpm: number, accuracy: number): number {
    return Math.round(wpm * (accuracy / 100) * 100) / 100;
  }

  /**
   * Calculate comprehensive typing statistics
   */
  static calculateStats(originalText: string, typedText: string, timeInSeconds: number): TypingStats {
    const charactersTyped = typedText.length;
    const charactersCorrect = Math.min(
      originalText.length,
      typedText.length,
      [...typedText].filter((char, index) => char === originalText[index]).length
    );
    const errors = this.countErrors(originalText, typedText);
    const accuracy = this.calculateAccuracy(originalText, typedText);
    const wpm = this.calculateWPM(charactersTyped, timeInSeconds);

    return {
      wpm,
      accuracy,
      errors,
      timeElapsed: timeInSeconds,
      charactersTyped,
      charactersCorrect
    };
  }
}

// Game text management
export class GameTextManager {
  /**
   * Get a random game text based on difficulty
   */
  static getRandomText(difficulty?: 'easy' | 'medium' | 'hard'): GameText {
    const filteredTexts = difficulty 
      ? GAME_TEXTS.filter(text => text.difficulty === difficulty)
      : GAME_TEXTS;
    
    const randomIndex = Math.floor(Math.random() * filteredTexts.length);
    return filteredTexts[randomIndex];
  }

  /**
   * Get a specific game text by ID
   */
  static getTextById(textId: string): GameText | null {
    return GAME_TEXTS.find(text => text.id === textId) || null;
  }

  /**
   * Get all available game texts
   */
  static getAllTexts(): GameText[] {
    return [...GAME_TEXTS];
  }
}

// Leaderboard management with Redis
export class LeaderboardManager {
  private static readonly LEADERBOARD_KEY = 'typeracer:leaderboard';
  private static readonly DAILY_LEADERBOARD_KEY = 'typeracer:leaderboard:daily';
  private static readonly WEEKLY_LEADERBOARD_KEY = 'typeracer:leaderboard:weekly';

  /**
   * Add a new leaderboard entry
   */
  static async addEntry(entry: LeaderboardEntry): Promise<void> {
    const kv = Devvit.kvStore();
    
    // Add to all-time leaderboard
    await kv.set(`${this.LEADERBOARD_KEY}:${entry.id}`, JSON.stringify(entry));
    
    // Add to daily leaderboard (reset daily)
    const today = new Date().toISOString().split('T')[0];
    await kv.set(`${this.DAILY_LEADERBOARD_KEY}:${today}:${entry.id}`, JSON.stringify(entry));
    
    // Add to weekly leaderboard (reset weekly)
    const weekStart = this.getWeekStart();
    await kv.set(`${this.WEEKLY_LEADERBOARD_KEY}:${weekStart}:${entry.id}`, JSON.stringify(entry));
  }

  /**
   * Get leaderboard entries for a specific timeframe
   */
  static async getLeaderboard(request: GetLeaderboardRequest): Promise<GetLeaderboardResponse> {
    const kv = Devvit.kvStore();
    const limit = request.limit || 10;
    const timeframe = request.timeframe || 'all-time';
    
    let keyPrefix: string;
    let entries: LeaderboardEntry[] = [];
    
    switch (timeframe) {
      case 'daily':
        const today = new Date().toISOString().split('T')[0];
        keyPrefix = `${this.DAILY_LEADERBOARD_KEY}:${today}:`;
        break;
      case 'weekly':
        const weekStart = this.getWeekStart();
        keyPrefix = `${this.WEEKLY_LEADERBOARD_KEY}:${weekStart}:`;
        break;
      default:
        keyPrefix = `${this.LEADERBOARD_KEY}:`;
    }
    
    // Get all entries for the timeframe
    const keys = await kv.list(keyPrefix);
    for (const key of keys) {
      const entryData = await kv.get(key);
      if (entryData) {
        entries.push(JSON.parse(entryData));
      }
    }
    
    // Sort by score (WPM * accuracy) in descending order
    entries.sort((a, b) => b.score - a.score);
    
    // Add rank numbers
    entries.forEach((entry, index) => {
      entry.rank = index + 1;
    });
    
    // Return limited results
    const limitedEntries = entries.slice(0, limit);
    
    return {
      entries: limitedEntries,
      totalPlayers: entries.length,
      timeframe
    };
  }

  /**
   * Get the start of the current week (Monday)
   */
  private static getWeekStart(): string {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust when day is Sunday
    const monday = new Date(now.setDate(diff));
    return monday.toISOString().split('T')[0];
  }

  /**
   * Reset daily leaderboard (called by cron job)
   */
  static async resetDailyLeaderboard(): Promise<void> {
    const kv = Devvit.kvStore();
    const today = new Date().toISOString().split('T')[0];
    const keys = await kv.list(`${this.DAILY_LEADERBOARD_KEY}:${today}:`);
    
    for (const key of keys) {
      await kv.delete(key);
    }
  }

  /**
   * Reset weekly leaderboard (called by cron job)
   */
  static async resetWeeklyLeaderboard(): Promise<void> {
    const kv = Devvit.kvStore();
    const weekStart = this.getWeekStart();
    const keys = await kv.list(`${this.WEEKLY_LEADERBOARD_KEY}:${weekStart}:`);
    
    for (const key of keys) {
      await kv.delete(key);
    }
  }
}

// Game session management
export class GameSessionManager {
  private static readonly SESSION_KEY = 'typeracer:session';

  /**
   * Create a new game session
   */
  static async createSession(playerId: string, gameText: GameText): Promise<GameSession> {
    const session: GameSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      playerId,
      textToType: gameText.content,
      startTime: new Date(),
      typedText: '',
      wpm: 0,
      accuracy: 0,
      errors: 0,
      isCompleted: false
    };

    const kv = Devvit.kvStore();
    await kv.set(`${this.SESSION_KEY}:${session.id}`, JSON.stringify(session));
    
    return session;
  }

  /**
   * Get a game session by ID
   */
  static async getSession(sessionId: string): Promise<GameSession | null> {
    const kv = Devvit.kvStore();
    const sessionData = await kv.get(`${this.SESSION_KEY}:${sessionId}`);
    
    if (!sessionData) return null;
    
    return JSON.parse(sessionData);
  }

  /**
   * Update a game session
   */
  static async updateSession(session: GameSession): Promise<void> {
    const kv = Devvit.kvStore();
    await kv.set(`${this.SESSION_KEY}:${session.id}`, JSON.stringify(session));
  }

  /**
   * Complete a game session and calculate final stats
   */
  static async completeSession(sessionId: string, typedText: string): Promise<GameSession | null> {
    const session = await this.getSession(sessionId);
    if (!session) return null;

    const endTime = new Date();
    const timeInSeconds = (endTime.getTime() - session.startTime.getTime()) / 1000;
    
    const stats = TypingCalculator.calculateStats(session.textToType, typedText, timeInSeconds);
    
    session.endTime = endTime;
    session.typedText = typedText;
    session.wpm = stats.wpm;
    session.accuracy = stats.accuracy;
    session.errors = stats.errors;
    session.isCompleted = true;

    await this.updateSession(session);
    return session;
  }
}
