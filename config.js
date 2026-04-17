// Firebase Configuration
// Replace with your Firebase config from the Firebase Console
export const firebaseConfig = {
  apiKey: "AIzaSyAfcvRqEKt4SvpNzlFjveqvWF1xRElJ148",
  authDomain: "kingdom-family-forge.firebaseapp.com",
  projectId: "kingdom-family-forge",
  storageBucket: "kingdom-family-forge.firebasestorage.app",
  messagingSenderId: "79697579755",
  appId: "1:79697579755:web:1345d84a06a22e9fa9b8ae"
};

// Claude API Configuration
export const claudeConfig = {
  apiKey: process.env.CLAUDE_API_KEY || "YOUR_CLAUDE_API_KEY",
  model: "claude-3-5-sonnet-20241022"
};

// App Configuration
export const appConfig = {
  messagesPerDay: 3,
  timeZone: 'Africa/Johannesburg', // Cape Town
  messageResetTime: '00:00',
  appVersion: '1.0.0'
};

// Theme Configuration
export const themes = {
  dad: {
    name: 'The Garden',
    themes: [
      {
        id: 'moss-forest',
        name: 'Mossy Forest',
        primary: '#2D5016',
        secondary: '#4A7023',
        accent: '#8FBC8F',
        background: '#F5F5F0'
      },
      {
        id: 'desert-soil',
        name: 'Desert Soil',
        primary: '#8B4513',
        secondary: '#CD853F',
        accent: '#DEB887',
        background: '#FFF8DC'
      },
      {
        id: 'night-garden',
        name: 'Night Garden',
        primary: '#1a3a1a',
        secondary: '#2d5a2d',
        accent: '#6b9d6b',
        background: '#0f1f0f'
      }
    ]
  },
  mom: {
    name: 'The Studio',
    themes: [
      {
        id: 'amethyst-dusk',
        name: 'Amethyst Dusk',
        primary: '#6B46C1',
        secondary: '#9333EA',
        accent: '#E9D5FF',
        background: '#FAF5FF'
      },
      {
        id: 'white-sage',
        name: 'White Sage',
        primary: '#7C8E6F',
        secondary: '#9CA89C',
        accent: '#D4E8D4',
        background: '#F8FAFA'
      },
      {
        id: 'rose-altar',
        name: 'Rose Altar',
        primary: '#C84B31',
        secondary: '#E8B4B8',
        accent: '#F5D7D7',
        background: '#FEF5F5'
      }
    ]
  }
};
