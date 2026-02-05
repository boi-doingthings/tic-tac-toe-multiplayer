# Tic Tac Toe - Multiplayer Game

A real-time multiplayer tic-tac-toe game where you can play with friends remotely using room codes.

## Features

- Create a game and get a unique 6-character room code
- Share the code with a friend to play together
- Real-time gameplay - moves sync instantly
- Simple and clean interface
- Works on desktop and mobile

## Setup Instructions

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the steps
3. Once created, click on "Web" (</> icon) to add a web app
4. Register your app with a nickname
5. Copy the Firebase configuration object

### 2. Set Up Firebase Realtime Database

1. In your Firebase project, go to "Build" > "Realtime Database"
2. Click "Create Database"
3. Choose a location (closest to your users)
4. Start in "Test mode" for now (you can add security rules later)
5. Click "Enable"

### 3. Configure the App

1. Open `app.js`
2. Find the `firebaseConfig` object at the top
3. Replace the placeholder values with your Firebase config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 4. Deploy

You can deploy this app to any static hosting service:

#### Option A: Firebase Hosting (Recommended)

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project folder
firebase init hosting

# Deploy
firebase deploy
```

#### Option B: Netlify

1. Drag and drop the folder to [Netlify Drop](https://app.netlify.com/drop)
2. Or connect your Git repository for automatic deployments

#### Option C: Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

#### Option D: GitHub Pages

1. Push your code to a GitHub repository
2. Go to Settings > Pages
3. Select your branch and root folder
4. Your site will be live at `https://yourusername.github.io/repository-name`

### 5. Add Security Rules (Important!)

Once you're ready for production, update your Firebase Realtime Database rules:

1. Go to Firebase Console > Realtime Database > Rules
2. Replace with these rules:

```json
{
  "rules": {
    "rooms": {
      "$roomId": {
        ".read": true,
        ".write": true,
        ".validate": "newData.hasChildren(['board', 'currentTurn', 'playerX', 'playerO'])"
      }
    }
  }
}
```

## How to Play

1. **Create a game**: Click "Create New Game" to generate a room code
2. **Share the code**: Send the 6-character code to your friend
3. **Join the game**: Your friend enters the code and clicks "Join Game"
4. **Play**: Take turns clicking cells to place X's and O's
5. **Win**: Get three in a row horizontally, vertically, or diagonally!

## Files

- `index.html` - Main HTML structure
- `style.css` - Styling and layout
- `app.js` - Game logic and Firebase integration
- `README.md` - This file

## Customization

You can easily customize the game by editing:
- Colors in `style.css` (look for the gradient colors)
- Room code length in `app.js` (change the loop in `generateRoomCode()`)
- Cleanup interval for old rooms (currently set to 1 hour)

## Troubleshooting

- **"Room not found" error**: Make sure the room code is correct and the game creator hasn't left
- **Game not syncing**: Check your Firebase configuration and internet connection
- **Can't join room**: Make sure the room isn't already full (only 2 players allowed)

## License

Free to use and modify!
