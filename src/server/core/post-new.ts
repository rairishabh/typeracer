import { context, reddit } from '@devvit/web/server';

export const createPost = async () => {
  const { subredditName } = context;
  if (!subredditName) {
    throw new Error('subredditName is required');
  }

  return await reddit.submitCustomPost({
    splash: {
      // Splash Screen Configuration
      appDisplayName: 'reddit-typeracer',
      backgroundUri: 'default-splash.png',
      buttonLabel: 'Start TypeRacer',
      description: 'Compete in typing speed challenges with other Redditors!',
      entryUri: 'index.html',
      heading: 'Welcome to Reddit TypeRacer!',
      appIconUri: 'default-icon.png',
    },
    postData: {
      gameState: 'initial',
      score: 0,
    },
    subredditName: subredditName,
    title: 'Reddit TypeRacer - Multiplayer Typing Game',
  });
};
