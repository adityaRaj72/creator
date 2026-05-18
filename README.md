# Creator

A high-performance content generation platform for blog posts, social media, and SEO optimization. 
Built with React, Express, Firebase, and integrating the Google Gemini API.

## Project Structure

This project follows a full-stack monolithic architecture for development, designed to be easily decoupled for production deployment:
- **`src/`**: Contains the React frontend (built with Vite, Tailwind CSS, React Three Fiber, Motion).
- **`server.ts`**: The NodeJS + Express backend server. Provide API routes for content generation.
- **`firestore.rules`**: Firebase Security Rules guarding the database operations directly from the client.
- **`firebase-blueprint.json`**: An intermediate representation documenting the core Database schemas.

## Requirements

1. **Node.js**: v18 or newer.
2. **Firebase Account**: Set up a Firebase project, configure Firestore Database and Google Authentication.
3. **Gemini API Key**: required for content generation.

## Local Setup

1. Clone or download this project.
2. Run `npm install` to install all dependencies.
3. Create a `.env` file in the root of the project with your API keys:
   ```env
   GEMINI_API_KEY="your-google-gemini-api-key"
   ```
4. Setup Firebase configuration:
   Rename `firebase-applet-config.json` and initialize it with your own Firebase project credentials.
5. Deploy Firebase Rules:
   Install the Firebase CLI and run `firebase deploy --only firestore:rules`.
6. Start the development server:
   ```bash
   npm run dev
   ```

## Production Deployment

This project uses a unified Vite + Express setup for local preview, but we recommend decoupling them for production.

### 1. Frontend (Vercel)
You can deploy the frontend on Vercel easily:
* Update `package.json` build script to just `vite build`.
* Configure Vercel to use `npm run build` and output directory `dist`.
* Point any API requests (if hardcoded) to your backend URL.

### 2. Backend (Firebase Functions or Cloud Run)
* You can deploy `server.ts` using Google Cloud Run, Heroku, or convert the API endpoints to Firebase Cloud Functions.
* Make sure `GEMINI_API_KEY` is securely stored in your environment's secrets management (e.g., Google Cloud Runtime Secrets).

## Tech Stack
- Frontend: React, Vite, Tailwind CSS, React Three Fiber, Motion, Lucide React
- Backend: NodeJS, Express, Google Gen AI SDK
- Database & Authentication: Firebase Firestore, Firebase Google Auth
