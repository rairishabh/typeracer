// Core game types for Reddit TypeRacer
export interface Player {
  id: string;
  username: string; // Reddit username format: u/username
  displayName: string;
  joinDate: Date;
}

export interface GameSession {
  id: string;
  playerId: string;
  textToType: string;
  startTime: Date;
  endTime?: Date;
  typedText: string;
  wpm: number;
  accuracy: number;
  errors: number;
  isCompleted: boolean;
}

export interface LeaderboardEntry {
  id: string;
  playerId: string;
  username: string;
  displayName: string;
  wpm: number;
  accuracy: number;
  score: number; // Combined score: wpm * accuracy
  gameSessionId: string;
  timestamp: Date;
  rank?: number;
}

export interface TypingStats {
  wpm: number;
  accuracy: number;
  errors: number;
  timeElapsed: number; // in seconds
  charactersTyped: number;
  charactersCorrect: number;
}

export interface GameText {
  id: string;
  content: string;
  difficulty: 'easy' | 'medium' | 'hard';
  wordCount: number;
  characterCount: number;
  category: string;
}

// API request/response types
export interface SubmitGameRequest {
  gameSessionId: string;
  typedText: string;
  endTime: Date;
}

export interface SubmitGameResponse {
  success: boolean;
  gameSession: GameSession;
  leaderboardEntry: LeaderboardEntry;
  newRank: number;
}

export interface GetLeaderboardRequest {
  limit?: number;
  timeframe?: 'daily' | 'weekly' | 'all-time';
}

export interface GetLeaderboardResponse {
  entries: LeaderboardEntry[];
  totalPlayers: number;
  timeframe: string;
}

export interface StartGameRequest {
  difficulty?: 'easy' | 'medium' | 'hard';
  textId?: string;
}

export interface StartGameResponse {
  gameSession: GameSession;
  gameText: GameText;
}

// Legacy types for compatibility
export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

// Counter interface for compatibility
export interface Counter {
  count: number;
  username: string;
}