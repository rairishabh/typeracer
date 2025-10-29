import express from 'express';
import { 
  InitResponse, 
  IncrementResponse, 
  DecrementResponse
} from '../shared/types/api';
import { redis, reddit, createServer, context, getServerPort } from '@devvit/web/server';
import { createPost } from './core/post';
// Removed complex imports for now to fix build issues

const app = express();

// Middleware for JSON body parsing
app.use(express.json());
// Middleware for URL-encoded body parsing
app.use(express.urlencoded({ extended: true }));
// Middleware for plain text body parsing
app.use(express.text());

const router = express.Router();

router.get<{ postId: string }, InitResponse | { status: string; message: string }>(
  '/api/init',
  async (_req, res): Promise<void> => {
    const { postId } = context;

    if (!postId) {
      console.error('API Init Error: postId not found in devvit context');
      res.status(400).json({
        status: 'error',
        message: 'postId is required but missing from context',
      });
      return;
    }

    try {
      const [count, username] = await Promise.all([
        redis.get('count'),
        reddit.getCurrentUsername(),
      ]);

      res.json({
        type: 'init',
        postId: postId,
        count: count ? parseInt(count) : 0,
        username: username ?? 'anonymous',
      });
    } catch (error) {
      console.error(`API Init Error for post ${postId}:`, error);
      let errorMessage = 'Unknown error during initialization';
      if (error instanceof Error) {
        errorMessage = `Initialization failed: ${error.message}`;
      }
      res.status(400).json({ status: 'error', message: errorMessage });
    }
  }
);

router.post<{ postId: string }, IncrementResponse | { status: string; message: string }, unknown>(
  '/api/increment',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', 1),
      postId,
      type: 'increment',
    });
  }
);

router.post<{ postId: string }, DecrementResponse | { status: string; message: string }, unknown>(
  '/api/decrement',
  async (_req, res): Promise<void> => {
    const { postId } = context;
    if (!postId) {
      res.status(400).json({
        status: 'error',
        message: 'postId is required',
      });
      return;
    }

    res.json({
      count: await redis.incrBy('count', -1),
      postId,
      type: 'decrement',
    });
  }
);

// Typing Game API Endpoints - Simplified for now

// Start a new typing game
router.post('/api/typing-game/start', async (req, res): Promise<void> => {
  try {
    const { difficulty, textId } = req.body;
    
    // Get current user info
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated'
      });
      return;
    }

    // Simple game text for now
    const gameTexts = {
      easy: {
        id: 'easy-1',
        content: 'The quick brown fox jumps over the lazy dog. This is a simple sentence for beginners.',
        difficulty: 'easy',
        wordCount: 16,
        characterCount: 89,
        category: 'Classic'
      },
      medium: {
        id: 'medium-1',
        content: 'The art of programming is the art of organizing complexity, of mastering multitude and avoiding its chaos.',
        difficulty: 'medium',
        wordCount: 19,
        characterCount: 120,
        category: 'Programming'
      },
      hard: {
        id: 'hard-1',
        content: 'The fundamental theorem of calculus establishes the relationship between differentiation and integration, providing a cornerstone for mathematical analysis.',
        difficulty: 'hard',
        wordCount: 24,
        characterCount: 160,
        category: 'Mathematics'
      }
    };

    const selectedDifficulty = difficulty || 'easy';
    const gameText = gameTexts[selectedDifficulty as keyof typeof gameTexts] || gameTexts.easy;

    // Simple game session
    const gameSession = {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      playerId: username,
      textToType: gameText.content,
      startTime: new Date(),
      typedText: '',
      wpm: 0,
      accuracy: 0,
      errors: 0,
      isCompleted: false
    };

    res.json({
      gameSession,
      gameText
    });
  } catch (error) {
    console.error('Error starting typing game:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to start typing game'
    });
  }
});

// Submit completed typing game
router.post('/api/typing-game/submit', async (req, res): Promise<void> => {
  try {
    const { gameSessionId, typedText, endTime } = req.body;
    
    // Get current user info
    const username = await reddit.getCurrentUsername();
    if (!username) {
      res.status(401).json({
        status: 'error',
        message: 'User not authenticated'
      });
      return;
    }

    // Simple calculation for now
    const timeInSeconds = 60; // Mock time
    const wpm = Math.round((typedText.length / 5) / (timeInSeconds / 60));
    const accuracy = 95; // Mock accuracy

    const completedSession = {
      id: gameSessionId,
      playerId: username,
      textToType: 'The quick brown fox jumps over the lazy dog.',
      startTime: new Date(Date.now() - timeInSeconds * 1000),
      endTime: new Date(),
      typedText,
      wpm,
      accuracy,
      errors: 0,
      isCompleted: true
    };

    const leaderboardEntry = {
      id: `entry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      playerId: username,
      username: `u/${username}`,
      displayName: username,
      wpm,
      accuracy,
      score: wpm * (accuracy / 100),
      gameSessionId,
      timestamp: new Date(),
      rank: 1
    };

    res.json({
      success: true,
      gameSession: completedSession,
      leaderboardEntry,
      newRank: 1
    });
  } catch (error) {
    console.error('Error submitting typing game:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to submit typing game'
    });
  }
});

// Get leaderboard
router.get('/api/typing-game/leaderboard', async (req, res): Promise<void> => {
  try {
    const { limit = 10, timeframe = 'all-time' } = req.query;
    
    // Mock leaderboard data
    const entries = [
      {
        id: 'entry_1',
        playerId: 'user1',
        username: 'u/example_user1',
        displayName: 'example_user1',
        wpm: 75.5,
        accuracy: 98.2,
        score: 74.1,
        gameSessionId: 'session_1',
        timestamp: new Date(),
        rank: 1
      },
      {
        id: 'entry_2',
        playerId: 'user2',
        username: 'u/example_user2',
        displayName: 'example_user2',
        wpm: 68.3,
        accuracy: 95.7,
        score: 65.4,
        gameSessionId: 'session_2',
        timestamp: new Date(),
        rank: 2
      }
    ];

    res.json({
      entries: entries.slice(0, parseInt(limit as string)),
      totalPlayers: entries.length,
      timeframe
    });
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get leaderboard'
    });
  }
});

// Get available game texts
router.get('/api/typing-game/texts', async (_req, res): Promise<void> => {
  try {
    const texts = [
      {
        id: 'easy-1',
        content: 'The quick brown fox jumps over the lazy dog. This is a simple sentence for beginners.',
        difficulty: 'easy',
        wordCount: 16,
        characterCount: 89,
        category: 'Classic'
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
        id: 'hard-1',
        content: 'The fundamental theorem of calculus establishes the relationship between differentiation and integration, providing a cornerstone for mathematical analysis.',
        difficulty: 'hard',
        wordCount: 24,
        characterCount: 160,
        category: 'Mathematics'
      }
    ];
    
    res.json({ texts });
  } catch (error) {
    console.error('Error getting game texts:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to get game texts'
    });
  }
});

// Legacy endpoints for compatibility
router.post('/internal/on-app-install', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      status: 'success',
      message: `Post created in subreddit ${context.subredditName} with id ${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

router.post('/internal/menu/start-game', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

// Legacy menu endpoint for compatibility
router.post('/internal/menu/post-create', async (_req, res): Promise<void> => {
  try {
    const post = await createPost();

    res.json({
      navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
    });
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    res.status(400).json({
      status: 'error',
      message: 'Failed to create post',
    });
  }
});

// Use router middleware
app.use(router);

// Get port from environment variable with fallback
const port = getServerPort();

const server = createServer(app);
server.on('error', (err) => console.error(`server error; ${err.stack}`));
server.listen(port);
