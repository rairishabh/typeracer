# Reddit TypeRacer ⚡

An interactive typing speed game built for Reddit using Devvit Web. Test your typing skills, compete with Redditors worldwide, and climb the global leaderboard in this engaging typing challenge!

## 🎯 What This Game Is

Reddit TypeRacer is a real-time typing speed game that runs directly within Reddit posts. Players are presented with text passages of varying difficulty and must type them as quickly and accurately as possible. The game tracks your Words Per Minute (WPM), accuracy percentage, and errors in real-time, then submits your score to a global leaderboard where you can compete with other Reddit users.

## ✨ What Makes This Game Innovative

- **Seamless Reddit Integration**: Runs natively within Reddit posts using Devvit Web technology
- **Stunning Visual Design**: Features an animated splash screen with floating particles, gradient orbs, and smooth transitions
- **Real-time Character Highlighting**: Each character is highlighted in real-time as you type - green for correct, red for errors, with a pulsing cursor
- **Live Demo Animation**: The splash screen includes a typing animation that demonstrates the game concept
- **Mobile-First Design**: Optimized for both desktop and mobile Reddit users
- **Interactive Difficulty Selection**: Beautiful gradient cards with hover effects and animations for choosing game difficulty
- **Comprehensive Statistics**: Tracks WPM, accuracy, errors, and time with live updates during gameplay
- **Dynamic Leaderboards**: Multiple timeframes (daily, weekly, all-time) with real-time ranking updates

## 🎮 How to Play - Step by Step

### Getting Started
1. **Open the Game**: Click the "Launch App" button when you see the TypeRacer post in your Reddit feed
2. **Choose Your Challenge**: On the splash screen, select your difficulty level:
   - **🐰 Easy**: Simple words & sentences (perfect for beginners)
   - **🏃 Medium**: Moderate complexity text (good for practice)  
   - **🚀 Hard**: Complex sentences & symbols (challenge yourself!)

### During Gameplay
3. **Read the Text**: The text you need to type appears in the gray box with word/character counts
4. **Start Typing**: Click in the text area and begin typing the displayed text
5. **Watch Live Stats**: Monitor your real-time statistics:
   - **WPM**: Words per minute (updates as you type)
   - **Accuracy**: Percentage of correct characters
   - **Errors**: Number of mistakes made
   - **Time**: Elapsed time since you started

### Visual Feedback
6. **Character Highlighting**: As you type, each character is highlighted:
   - **Green background**: Correctly typed characters
   - **Red background**: Incorrectly typed characters  
   - **Yellow highlight**: Current character position (with pulsing animation)
   - **Progress bar**: Shows completion percentage

### Finishing the Game
7. **Submit Your Score**: When finished typing, either:
   - Press **Ctrl+Enter** on your keyboard, or
   - Click the **"Submit Game"** button
8. **View Results**: See your final statistics and combined score
9. **Check Leaderboard**: Your score is automatically submitted to the global leaderboard
10. **Play Again**: Click "Play Again" to try a different difficulty or improve your score

### Leaderboard Competition
11. **View Rankings**: Scroll down to see the leaderboard with different timeframes:
    - **Today**: Daily rankings that reset at midnight
    - **This Week**: Weekly rankings that reset every Monday
    - **All Time**: Permanent records of the best scores ever
12. **Understand Scoring**: Your leaderboard position is based on your **Combined Score** (WPM × Accuracy percentage)

## 🚀 Quick Start for Developers

### Prerequisites

- Node.js 22.2.0 or higher
- npm or yarn
- Reddit account for testing

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd reddit-typeracer
   npm install
   ```

2. **Start development:**
   ```bash
   npm run dev
   ```
   This will start the Devvit playtest environment and provide you with a test subreddit URL.

3. **Deploy to Reddit:**
   ```bash
   npm run launch
   ```

### Development Testing
- The `npm run dev` command creates a test subreddit (e.g., `r/typeracer_dev`)
- Open the provided playtest URL in your browser to test the game
- The app appears as a post with a "Launch App" button

## 📊 Scoring System

### Words Per Minute (WPM)
- **Formula**: `(characters_typed / 5) / (time_in_minutes)`
- **Standard**: 5 characters = 1 word (industry standard)
- **Updates**: Calculated in real-time every 100ms during gameplay
- **Range**: 0-200+ WPM

### Accuracy Calculation
- **Formula**: `(correct_characters / total_characters) * 100`
- **Method**: Character-by-character comparison with the original text
- **Range**: 0-100%
- **Visual Feedback**: Green highlighting for correct, red for incorrect characters

### Error Tracking
- **Incorrect Characters**: Characters that don't match the original text
- **Extra Characters**: Typing beyond the required text length
- **Missing Characters**: Not completing the full text
- **Real-time Display**: Error count updates as you type

### Combined Score (Leaderboard Ranking)
- **Formula**: `WPM × (Accuracy / 100)`
- **Purpose**: Balances both speed and accuracy for fair competition
- **Example**: 60 WPM at 95% accuracy = 57.0 combined score
- **Leaderboard**: Ranked by combined score in descending order

## 🏗️ Architecture

### Frontend (React + TypeScript)
- **SplashScreen**: Animated difficulty selection with live typing demo
- **TypingArea**: Main game interface with real-time character highlighting
- **Leaderboard**: Global rankings with timeframe filters and rank badges
- **useTypingGame**: Custom React hook managing game state and API calls

### Key Components
- **Real-time Stats Display**: Live WPM, accuracy, errors, and timer updates
- **Character-by-Character Highlighting**: Visual feedback for typing accuracy
- **Progress Tracking**: Dynamic progress bar and completion percentage
- **Responsive Design**: Mobile-first approach with Tailwind CSS

### Backend Integration (Devvit Server)
- **API Endpoints**: RESTful endpoints for game operations (`/api/typing-game/*`)
- **Game Session Management**: Tracks individual typing sessions
- **Leaderboard System**: Redis-based storage with multiple timeframes
- **Text Management**: Curated text passages for different difficulty levels

### Data Flow
1. **Game Start**: Client requests game session with selected difficulty
2. **Real-time Updates**: Client calculates live stats during typing
3. **Game Submission**: Client submits completed game to server
4. **Leaderboard Update**: Server processes score and updates rankings
5. **Results Display**: Client shows final stats and updated leaderboard position

## 🧪 Development & Testing

### Available Scripts
```bash
# Development (starts all services)
npm run dev

# Build for production
npm run build

# Deploy to Reddit
npm run launch

# Type checking
npm run type-check

# Code formatting
npm run format

# Linting
npm run lint
```

### Development Workflow
- **Live Reload**: Client and server hot reloading during development
- **Type Safety**: Strict TypeScript checking across all components
- **Code Quality**: ESLint and Prettier for consistent code style
- **Devvit Integration**: Seamless Reddit platform integration and testing

## 📁 Project Structure

```
reddit-typeracer/
├── src/
│   ├── client/                    # React frontend (runs in Reddit webview)
│   │   ├── components/
│   │   │   ├── SplashScreen.tsx   # Animated difficulty selection screen
│   │   │   ├── TypingArea.tsx     # Main typing interface with live stats
│   │   │   └── Leaderboard.tsx    # Rankings display with timeframes
│   │   ├── hooks/
│   │   │   └── useTypingGame.ts   # Game state management hook
│   │   ├── App.tsx                # Main application component
│   │   ├── main.tsx               # React entry point
│   │   ├── index.html             # HTML template
│   │   └── index.css              # Tailwind CSS imports
│   ├── server/                    # Devvit backend (Node.js/Express)
│   │   └── index.ts               # API endpoints and Reddit integration
│   └── shared/                    # Shared TypeScript types
│       └── types/
│           └── api.ts             # Game data interfaces
├── assets/                        # Static game assets
├── dist/                          # Build output (client + server)
├── devvit.json                    # Devvit app configuration
├── package.json                   # Dependencies and scripts
└── tsconfig.json                  # TypeScript configuration
```

## 🎨 Game Features in Detail

### Animated Splash Screen
- **Floating Particles**: 20 animated particles with random positioning and timing
- **Gradient Orbs**: Three large animated gradient orbs with blob animation
- **Live Typing Demo**: Animated typing demonstration with cursor
- **Interactive Difficulty Cards**: Hover effects, scaling, and shine animations
- **Responsive Design**: Adapts beautifully to mobile and desktop screens

### Real-time Typing Interface
- **Character Highlighting**: Instant visual feedback for each typed character
- **Live Statistics**: WPM, accuracy, errors, and time update every 100ms
- **Progress Tracking**: Visual progress bar and completion percentage
- **Keyboard Shortcuts**: Ctrl+Enter to submit, intuitive controls
- **Error Prevention**: Input validation and game state management

### Leaderboard System
- **Multiple Timeframes**: Daily, weekly, and all-time rankings
- **Rank Badges**: Gold, silver, bronze medals for top 3 positions
- **Color-coded Stats**: Visual indicators for WPM and accuracy levels
- **Real-time Updates**: Automatic refresh after game completion
- **Player Profiles**: Username display with join dates and avatars

### Technical Features
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Type Safety**: Full TypeScript implementation with strict typing
- **Error Handling**: Comprehensive error states and user feedback
- **Performance**: Optimized rendering and efficient state management
- **Accessibility**: Keyboard navigation and screen reader support

## 🚀 Deployment

### Development
```bash
npm run dev          # Start all services
npm run dev:client   # Frontend only
npm run dev:server   # Backend only
npm run dev:devvit   # Devvit playtest
```

### Production
```bash
npm run build        # Build all components
npm run deploy       # Deploy to Devvit
npm run launch       # Deploy and publish
```

## 📈 Performance

### Optimization Features
- **Redis Caching**: Fast leaderboard queries
- **Pure Functions**: Predictable, testable calculations
- **Lazy Loading**: Components load on demand
- **Responsive Design**: Mobile-first approach

### Monitoring
- **Real-time Stats**: Live WPM/accuracy updates
- **Error Tracking**: Comprehensive error logging
- **Performance Metrics**: Response time monitoring

## 🔒 Security

### Data Protection
- **Input Validation**: All user input sanitized
- **Rate Limiting**: Prevent API abuse
- **Authentication**: Reddit OAuth integration
- **Data Encryption**: Secure Redis connections

### Privacy
- **Minimal Data**: Only essential user information stored
- **Anonymization**: Usernames only, no personal data
- **GDPR Compliance**: Data deletion capabilities

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and add tests
4. Run tests: `npm test`
5. Commit changes: `git commit -m 'Add amazing feature'`
6. Push to branch: `git push origin feature/amazing-feature`
7. Open Pull Request

### Code Standards
- **TypeScript**: Strict mode enabled
- **ESLint**: Enforced code style
- **Prettier**: Automatic formatting
- **Tests**: 85% coverage minimum

## 📚 API Documentation

### Game API Endpoints

#### `POST /api/typing-game/start`
Initiates a new typing game session with selected difficulty.

**Request Body:**
```typescript
{
  difficulty?: 'easy' | 'medium' | 'hard';  // Optional, defaults to 'medium'
  textId?: string;                          // Optional, for specific text selection
}
```

**Response:**
```typescript
{
  gameSession: GameSession;  // New game session with unique ID
  gameText: GameText;        // Text content to type with metadata
}
```

#### `POST /api/typing-game/submit`
Submits completed typing game and calculates final score.

**Request Body:**
```typescript
{
  gameSessionId: string;     // Session ID from start response
  typedText: string;         // Complete text typed by user
  endTime: Date;             // Timestamp when user finished
}
```

**Response:**
```typescript
{
  success: boolean;
  gameSession: GameSession;      // Updated session with final stats
  leaderboardEntry: LeaderboardEntry;  // New leaderboard entry
  newRank: number;               // User's new ranking position
}
```

#### `GET /api/typing-game/leaderboard`
Retrieves current leaderboard rankings.

**Query Parameters:**
- `timeframe`: `'daily' | 'weekly' | 'all-time'` (default: 'all-time')
- `limit`: `number` (default: 10, max: 50)

**Response:**
```typescript
{
  entries: LeaderboardEntry[];   // Ranked list of top players
  totalPlayers: number;          // Total number of players in timeframe
  timeframe: string;             // Requested timeframe
}
```

## 🐛 Troubleshooting

### Common Issues

**Game won't load:**
- Ensure you're using Node.js 22.2.0 or higher
- Check that `npm run dev` completed successfully
- Verify the playtest URL is accessible in your browser
- Check browser console for JavaScript errors

**Typing interface not responding:**
- Click directly in the text area to focus the input
- Ensure the game session has started (select a difficulty first)
- Check that JavaScript is enabled in your browser
- Try refreshing the page and starting a new game

**Leaderboard not showing:**
- Check your internet connection
- Verify the API endpoints are responding
- Try switching between different timeframes (daily/weekly/all-time)
- Refresh the page to reload leaderboard data

**Stats not updating:**
- Ensure you're actively typing in the text area
- Check that the game timer has started (should show elapsed time)
- Verify the text content loaded properly
- Try starting a new game session

### Development Issues
```bash
# Check TypeScript compilation
npm run type-check

# Verify all dependencies are installed
npm install

# Clean build and restart
npm run build
npm run dev

# Check Devvit configuration
cat devvit.json
```

## 📄 License

This project is licensed under the BSD-3-Clause License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Reddit Devvit Team**: For the amazing platform
- **React Community**: For excellent documentation
- **TypeScript Team**: For type safety
- **Vitest Team**: For fast testing
- **Tailwind CSS**: For beautiful styling

## 🔮 Future Enhancements

### Planned Game Features
- **Multiplayer Racing**: Real-time races against other Reddit users
- **Daily Challenges**: Special themed typing challenges with unique rewards
- **Achievement System**: Unlock badges for milestones (speed demon, accuracy master, etc.)
- **Custom Text Upload**: Allow users to submit their own typing challenges
- **Tournament Mode**: Weekly tournaments with bracket-style elimination
- **Typing Lessons**: Practice mode with guided exercises for improvement

### Technical Roadmap
- **Enhanced Analytics**: Detailed performance tracking and improvement suggestions
- **Sound Effects**: Audio feedback for typing accuracy and completion
- **Themes & Customization**: Multiple visual themes and color schemes
- **Advanced Statistics**: Historical performance graphs and trend analysis
- **Social Features**: Friend challenges and private leaderboards
- **Mobile App**: Native mobile app with offline practice mode

### Platform Integration
- **Reddit Profile Integration**: Display typing stats on Reddit profiles
- **Subreddit Competitions**: Custom leaderboards for specific subreddits
- **Reddit Awards Integration**: Special typing challenges for award winners
- **Cross-platform Sync**: Sync progress across multiple devices

---

**Built with ❤️ for the Reddit community**

*Ready to test your typing skills? Start the game and see how you rank against other Redditors!*