import { describe, it, expect, beforeEach, vi } from 'vitest';
import { 
  TypingCalculator, 
  GameTextManager, 
  LeaderboardManager, 
  GameSessionManager 
} from '../typingGame';
import { GameText, GameSession, LeaderboardEntry } from '../../../shared/types/api';

// Mock Devvit for testing
vi.mock('@devvit/web', () => ({
  Devvit: {
    kvStore: vi.fn(() => ({
      set: vi.fn(),
      get: vi.fn(),
      list: vi.fn(),
      delete: vi.fn(),
    })),
  },
}));

describe('TypingCalculator', () => {
  describe('calculateWPM', () => {
    it('should calculate WPM correctly for normal input', () => {
      const result = TypingCalculator.calculateWPM(300, 60); // 300 chars in 60 seconds
      expect(result).toBe(60); // 300/5 = 60 words, 60/1 = 60 WPM
    });

    it('should return 0 for zero time', () => {
      const result = TypingCalculator.calculateWPM(100, 0);
      expect(result).toBe(0);
    });

    it('should return 0 for negative time', () => {
      const result = TypingCalculator.calculateWPM(100, -10);
      expect(result).toBe(0);
    });

    it('should calculate WPM for 30 seconds', () => {
      const result = TypingCalculator.calculateWPM(150, 30); // 150 chars in 30 seconds
      expect(result).toBe(60); // 150/5 = 30 words, 30/0.5 = 60 WPM
    });

    it('should handle decimal results', () => {
      const result = TypingCalculator.calculateWPM(100, 45); // 100 chars in 45 seconds
      expect(result).toBeCloseTo(26.67, 2); // 100/5 = 20 words, 20/0.75 = 26.67 WPM
    });
  });

  describe('calculateAccuracy', () => {
    it('should calculate 100% accuracy for perfect match', () => {
      const result = TypingCalculator.calculateAccuracy('Hello world', 'Hello world');
      expect(result).toBe(100);
    });

    it('should calculate accuracy for partial match', () => {
      const result = TypingCalculator.calculateAccuracy('Hello world', 'Hello word');
      expect(result).toBeCloseTo(90.91, 2); // 10/11 * 100 = 90.91%
    });

    it('should return 0% for empty input', () => {
      const result = TypingCalculator.calculateAccuracy('Hello world', '');
      expect(result).toBe(0);
    });

    it('should return 0% for empty original text', () => {
      const result = TypingCalculator.calculateAccuracy('', 'Hello world');
      expect(result).toBe(0);
    });

    it('should handle extra characters correctly', () => {
      const result = TypingCalculator.calculateAccuracy('Hello', 'Hello world');
      expect(result).toBe(100); // All original characters are correct
    });

    it('should handle missing characters correctly', () => {
      const result = TypingCalculator.calculateAccuracy('Hello world', 'Hello');
      expect(result).toBeCloseTo(45.45, 2); // 5/11 * 100 = 45.45%
    });

    it('should handle case sensitivity', () => {
      const result = TypingCalculator.calculateAccuracy('Hello World', 'hello world');
      expect(result).toBe(0); // No characters match due to case
    });
  });

  describe('countErrors', () => {
    it('should count 0 errors for perfect match', () => {
      const result = TypingCalculator.countErrors('Hello world', 'Hello world');
      expect(result).toBe(0);
    });

    it('should count character substitution errors', () => {
      const result = TypingCalculator.countErrors('Hello world', 'Hallo world');
      expect(result).toBe(1);
    });

    it('should count extra character errors', () => {
      const result = TypingCalculator.countErrors('Hello', 'Hello world');
      expect(result).toBe(6); // 6 extra characters
    });

    it('should count missing character errors', () => {
      const result = TypingCalculator.countErrors('Hello world', 'Hello');
      expect(result).toBe(6); // 6 missing characters
    });

    it('should count multiple types of errors', () => {
      const result = TypingCalculator.countErrors('Hello world', 'Hallo worl');
      expect(result).toBe(2); // 1 substitution + 1 missing
    });
  });

  describe('calculateScore', () => {
    it('should calculate score correctly', () => {
      const result = TypingCalculator.calculateScore(80, 95);
      expect(result).toBe(76); // 80 * 0.95 = 76
    });

    it('should handle zero WPM', () => {
      const result = TypingCalculator.calculateScore(0, 100);
      expect(result).toBe(0);
    });

    it('should handle zero accuracy', () => {
      const result = TypingCalculator.calculateScore(100, 0);
      expect(result).toBe(0);
    });

    it('should handle decimal inputs', () => {
      const result = TypingCalculator.calculateScore(45.5, 92.3);
      expect(result).toBeCloseTo(42.0, 1); // 45.5 * 0.923 = 42.0
    });
  });

  describe('calculateStats', () => {
    it('should calculate comprehensive stats correctly', () => {
      const originalText = 'Hello world';
      const typedText = 'Hello word';
      const timeInSeconds = 60;

      const result = TypingCalculator.calculateStats(originalText, typedText, timeInSeconds);

      expect(result.wpm).toBeCloseTo(1.67, 2); // 10 chars / 5 / 1 min = 2 WPM, but with 1 error = ~1.67
      expect(result.accuracy).toBeCloseTo(90.91, 2);
      expect(result.errors).toBe(1);
      expect(result.timeElapsed).toBe(60);
      expect(result.charactersTyped).toBe(10);
      expect(result.charactersCorrect).toBe(9);
    });

    it('should handle empty typed text', () => {
      const originalText = 'Hello world';
      const typedText = '';
      const timeInSeconds = 30;

      const result = TypingCalculator.calculateStats(originalText, typedText, timeInSeconds);

      expect(result.wpm).toBe(0);
      expect(result.accuracy).toBe(0);
      expect(result.errors).toBe(11); // All characters missing
      expect(result.timeElapsed).toBe(30);
      expect(result.charactersTyped).toBe(0);
      expect(result.charactersCorrect).toBe(0);
    });
  });
});

describe('GameTextManager', () => {
  describe('getRandomText', () => {
    it('should return a random text when no difficulty specified', () => {
      const result = GameTextManager.getRandomText();
      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.content).toBeDefined();
      expect(result.difficulty).toMatch(/^(easy|medium|hard)$/);
    });

    it('should return a text of specified difficulty', () => {
      const result = GameTextManager.getRandomText('easy');
      expect(result).toBeDefined();
      expect(result.difficulty).toBe('easy');
    });

    it('should return a text of medium difficulty', () => {
      const result = GameTextManager.getRandomText('medium');
      expect(result).toBeDefined();
      expect(result.difficulty).toBe('medium');
    });

    it('should return a text of hard difficulty', () => {
      const result = GameTextManager.getRandomText('hard');
      expect(result).toBeDefined();
      expect(result.difficulty).toBe('hard');
    });
  });

  describe('getTextById', () => {
    it('should return text for valid ID', () => {
      const result = GameTextManager.getTextById('easy-1');
      expect(result).toBeDefined();
      expect(result?.id).toBe('easy-1');
    });

    it('should return null for invalid ID', () => {
      const result = GameTextManager.getTextById('invalid-id');
      expect(result).toBeNull();
    });
  });

  describe('getAllTexts', () => {
    it('should return all available texts', () => {
      const result = GameTextManager.getAllTexts();
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return texts with all required properties', () => {
      const result = GameTextManager.getAllTexts();
      result.forEach(text => {
        expect(text.id).toBeDefined();
        expect(text.content).toBeDefined();
        expect(text.difficulty).toMatch(/^(easy|medium|hard)$/);
        expect(text.wordCount).toBeGreaterThan(0);
        expect(text.characterCount).toBeGreaterThan(0);
        expect(text.category).toBeDefined();
      });
    });
  });
});

describe('GameSessionManager', () => {
  const mockKvStore = {
    set: vi.fn(),
    get: vi.fn(),
    list: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(require('@devvit/web').Devvit.kvStore).mockReturnValue(mockKvStore);
  });

  describe('createSession', () => {
    it('should create a new game session', async () => {
      const playerId = 'player_123';
      const gameText: GameText = {
        id: 'test-1',
        content: 'Test content',
        difficulty: 'easy',
        wordCount: 2,
        characterCount: 12,
        category: 'Test'
      };

      const result = await GameSessionManager.createSession(playerId, gameText);

      expect(result).toBeDefined();
      expect(result.id).toMatch(/^session_\d+_[a-z0-9]+$/);
      expect(result.playerId).toBe(playerId);
      expect(result.textToType).toBe(gameText.content);
      expect(result.startTime).toBeInstanceOf(Date);
      expect(result.typedText).toBe('');
      expect(result.wpm).toBe(0);
      expect(result.accuracy).toBe(0);
      expect(result.errors).toBe(0);
      expect(result.isCompleted).toBe(false);
      expect(mockKvStore.set).toHaveBeenCalled();
    });
  });

  describe('getSession', () => {
    it('should return session for valid ID', async () => {
      const sessionId = 'session_123';
      const mockSession: GameSession = {
        id: sessionId,
        playerId: 'player_123',
        textToType: 'Test content',
        startTime: new Date(),
        typedText: '',
        wpm: 0,
        accuracy: 0,
        errors: 0,
        isCompleted: false
      };

      mockKvStore.get.mockResolvedValue(JSON.stringify(mockSession));

      const result = await GameSessionManager.getSession(sessionId);

      expect(result).toEqual(mockSession);
      expect(mockKvStore.get).toHaveBeenCalledWith(`typeracer:session:${sessionId}`);
    });

    it('should return null for invalid ID', async () => {
      mockKvStore.get.mockResolvedValue(null);

      const result = await GameSessionManager.getSession('invalid-id');

      expect(result).toBeNull();
    });
  });

  describe('updateSession', () => {
    it('should update session in storage', async () => {
      const session: GameSession = {
        id: 'session_123',
        playerId: 'player_123',
        textToType: 'Test content',
        startTime: new Date(),
        typedText: 'Test',
        wpm: 10,
        accuracy: 90,
        errors: 1,
        isCompleted: false
      };

      await GameSessionManager.updateSession(session);

      expect(mockKvStore.set).toHaveBeenCalledWith(
        `typeracer:session:${session.id}`,
        JSON.stringify(session)
      );
    });
  });

  describe('completeSession', () => {
    it('should complete session and calculate final stats', async () => {
      const sessionId = 'session_123';
      const mockSession: GameSession = {
        id: sessionId,
        playerId: 'player_123',
        textToType: 'Hello world',
        startTime: new Date(Date.now() - 60000), // 1 minute ago
        typedText: '',
        wpm: 0,
        accuracy: 0,
        errors: 0,
        isCompleted: false
      };

      mockKvStore.get.mockResolvedValue(JSON.stringify(mockSession));
      mockKvStore.set.mockResolvedValue(undefined);

      const typedText = 'Hello world';
      const result = await GameSessionManager.completeSession(sessionId, typedText);

      expect(result).toBeDefined();
      expect(result?.endTime).toBeInstanceOf(Date);
      expect(result?.typedText).toBe(typedText);
      expect(result?.isCompleted).toBe(true);
      expect(result?.wpm).toBeGreaterThan(0);
      expect(result?.accuracy).toBe(100);
      expect(result?.errors).toBe(0);
    });

    it('should return null for non-existent session', async () => {
      mockKvStore.get.mockResolvedValue(null);

      const result = await GameSessionManager.completeSession('invalid-id', 'test');

      expect(result).toBeNull();
    });
  });
});

describe('LeaderboardManager', () => {
  const mockKvStore = {
    set: vi.fn(),
    get: vi.fn(),
    list: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(require('@devvit/web').Devvit.kvStore).mockReturnValue(mockKvStore);
  });

  describe('addEntry', () => {
    it('should add entry to all leaderboards', async () => {
      const entry: LeaderboardEntry = {
        id: 'entry_123',
        playerId: 'player_123',
        username: 'u/testuser',
        displayName: 'testuser',
        wpm: 50,
        accuracy: 95,
        score: 47.5,
        gameSessionId: 'session_123',
        timestamp: new Date()
      };

      mockKvStore.set.mockResolvedValue(undefined);

      await LeaderboardManager.addEntry(entry);

      expect(mockKvStore.set).toHaveBeenCalledTimes(3); // all-time, daily, weekly
      expect(mockKvStore.set).toHaveBeenCalledWith(
        `typeracer:leaderboard:${entry.id}`,
        JSON.stringify(entry)
      );
    });
  });

  describe('getLeaderboard', () => {
    it('should return leaderboard entries sorted by score', async () => {
      const mockEntries = [
        {
          id: 'entry_1',
          playerId: 'player_1',
          username: 'u/user1',
          displayName: 'user1',
          wpm: 60,
          accuracy: 90,
          score: 54,
          gameSessionId: 'session_1',
          timestamp: new Date('2024-01-15T10:00:00Z')
        },
        {
          id: 'entry_2',
          playerId: 'player_2',
          username: 'u/user2',
          displayName: 'user2',
          wpm: 50,
          accuracy: 100,
          score: 50,
          gameSessionId: 'session_2',
          timestamp: new Date('2024-01-15T11:00:00Z')
        }
      ];

      mockKvStore.list.mockResolvedValue(['key1', 'key2']);
      mockKvStore.get
        .mockResolvedValueOnce(JSON.stringify(mockEntries[0]))
        .mockResolvedValueOnce(JSON.stringify(mockEntries[1]));

      const result = await LeaderboardManager.getLeaderboard({ limit: 10 });

      expect(result.entries).toHaveLength(2);
      expect(result.entries[0].score).toBeGreaterThan(result.entries[1].score);
      expect(result.entries[0].rank).toBe(1);
      expect(result.entries[1].rank).toBe(2);
    });

    it('should respect limit parameter', async () => {
      const mockEntries = Array.from({ length: 20 }, (_, i) => ({
        id: `entry_${i}`,
        playerId: `player_${i}`,
        username: `u/user${i}`,
        displayName: `user${i}`,
        wpm: 50 - i,
        accuracy: 100,
        score: 50 - i,
        gameSessionId: `session_${i}`,
        timestamp: new Date()
      }));

      mockKvStore.list.mockResolvedValue(mockEntries.map((_, i) => `key${i}`));
      mockKvStore.get.mockImplementation((key) => {
        const index = parseInt(key.replace('key', ''));
        return Promise.resolve(JSON.stringify(mockEntries[index]));
      });

      const result = await LeaderboardManager.getLeaderboard({ limit: 5 });

      expect(result.entries).toHaveLength(5);
    });

    it('should handle different timeframes', async () => {
      mockKvStore.list.mockResolvedValue([]);

      await LeaderboardManager.getLeaderboard({ timeframe: 'daily' });
      await LeaderboardManager.getLeaderboard({ timeframe: 'weekly' });
      await LeaderboardManager.getLeaderboard({ timeframe: 'all-time' });

      expect(mockKvStore.list).toHaveBeenCalledTimes(3);
    });
  });

  describe('resetDailyLeaderboard', () => {
    it('should clear daily leaderboard entries', async () => {
      const today = new Date().toISOString().split('T')[0];
      mockKvStore.list.mockResolvedValue([`typeracer:leaderboard:daily:${today}:entry1`]);
      mockKvStore.delete.mockResolvedValue(undefined);

      await LeaderboardManager.resetDailyLeaderboard();

      expect(mockKvStore.list).toHaveBeenCalledWith(`typeracer:leaderboard:daily:${today}:`);
      expect(mockKvStore.delete).toHaveBeenCalledWith(`typeracer:leaderboard:daily:${today}:entry1`);
    });
  });

  describe('resetWeeklyLeaderboard', () => {
    it('should clear weekly leaderboard entries', async () => {
      const weekStart = LeaderboardManager['getWeekStart']();
      mockKvStore.list.mockResolvedValue([`typeracer:leaderboard:weekly:${weekStart}:entry1`]);
      mockKvStore.delete.mockResolvedValue(undefined);

      await LeaderboardManager.resetWeeklyLeaderboard();

      expect(mockKvStore.list).toHaveBeenCalledWith(`typeracer:leaderboard:weekly:${weekStart}:`);
      expect(mockKvStore.delete).toHaveBeenCalledWith(`typeracer:leaderboard:weekly:${weekStart}:entry1`);
    });
  });
});
