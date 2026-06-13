# LoveLine Chat Deployment

This project is now set up for one easy deploy on Render.

## What You Deploy

Render runs both the website and the live chat server from `server.js`.

## Local Development

1. Install dependencies.

   ```bash
   npm install
   ```

2. Start the app.

   ```bash
   npm start
   ```

3. Open `http://localhost:3000` in two browser tabs or on two devices.

## Deploy on Render

1. Go to Render and create a new Web Service.
2. Connect this repository.
3. Render should use the root folder.
4. Set the build command to:

   ```bash
   npm install
   ```

5. Set the start command to:

   ```bash
   npm start
   ```

6. Click deploy.
7. After it finishes, open the Render URL on your phone and on the other person’s device.

## How It Works

- `server.js` serves the page and the Socket.IO connection.
- Both devices join the same chat room.
- Messages appear on both devices.
- Messages still disappear after 60 seconds.

## Important

- You do not need Netlify for this version.
- You do not need to copy any backend URL into the page.
- One Render service is enough.