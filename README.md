# FraudAlert

FraudAlert is a full-stack fraud detection platform with a Node.js backend and a React frontend.

## Features

- Express.js server setup
- MongoDB connection with retry logic
- Centralized dotenv-based configuration
- Request logger middleware
- Global error handler middleware
- JWT-based authentication
- Fraud detection scoring API
- Report submission and review APIs
- Aggregation-based analytics endpoints
- React frontend with Tailwind styling
- Health check endpoint at `GET /api/health`

## Project Structure

```text
src/
  config/
  controllers/
  routes/
  models/
  services/
  middlewares/
  utils/
  app.js
  server.js

client/
  src/
    components/
    context/
    lib/
    pages/
  index.html
  package.json
```

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the example environment file and update values if needed:

   ```bash
   cp .env.example .env
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Run the frontend in a separate terminal:

   ```bash
   npm run client:dev
   ```

## API Endpoints

- `POST /api/auth/register`: Register a user and receive a JWT
- `POST /api/auth/login`: Login and receive a JWT
- `GET /api/health`: Check service health
- `POST /api/detect`: Run fraud detection on submitted text
- `POST /api/report`: Create a fraud report for the authenticated user
- `GET /api/report`: List all reports, admin only
- `GET /api/analytics/overview`: Overview metrics, admin only
- `GET /api/analytics/trends`: Daily detection trends, admin only

## Environment Variables

- `PORT`: Application port
- `NODE_ENV`: Runtime environment
- `MONGODB_URI`: MongoDB connection string
- `DB_MAX_RETRIES`: Maximum number of MongoDB connection attempts
- `DB_RETRY_DELAY_MS`: Delay between retry attempts in milliseconds
- `CORS_ORIGIN`: Comma-separated list of allowed frontend origins
- `JWT_SECRET`: Secret used to sign JWT tokens
- `JWT_EXPIRES_IN`: JWT expiration window
- `URL_REPUTATION_API_URL`: External URL reputation API endpoint
- `URL_REPUTATION_API_KEY`: API key for the reputation provider
- `URL_REPUTATION_API_TIMEOUT_MS`: Timeout for reputation lookups in milliseconds
- `URL_REPUTATION_CACHE_TTL_MS`: In-memory reputation cache TTL in milliseconds

## Frontend Environment Variables

- `VITE_API_BASE_URL`: Base API URL for the React frontend, defaults to `http://localhost:5000/api`

## Deployment

### Backend on Render

1. Push the repository to GitHub.
2. Create a new Web Service in Render and point it to the repo root.
3. Use:

   ```bash
   Build Command: npm install
   Start Command: npm start
   ```

4. Add these environment variables in Render:

   ```bash
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=your_mongodb_connection_string
   DB_MAX_RETRIES=5
   DB_RETRY_DELAY_MS=5000
   CORS_ORIGIN=https://your-vercel-domain.vercel.app
   JWT_SECRET=your_secure_secret
   JWT_EXPIRES_IN=7d
   URL_REPUTATION_API_URL=optional_provider_url
   URL_REPUTATION_API_KEY=optional_provider_key
   URL_REPUTATION_API_TIMEOUT_MS=3000
   URL_REPUTATION_CACHE_TTL_MS=300000
   ```

5. Deploy and verify `GET /api/health`.

### Backend on Railway

1. Push the repository to GitHub.
2. Create a new Railway project from the repo root.
3. Railway will detect Node automatically. Use the default install command and set the start command to:

   ```bash
   npm start
   ```

4. Add the same backend environment variables used for Render.
5. After deploy, copy the generated backend URL for the frontend.

### Frontend on Vercel

1. Import the repository into Vercel.
2. Set the project root directory to `client`.
3. Use:

   ```bash
   Build Command: npm run build
   Output Directory: dist
   ```

4. Add:

   ```bash
   VITE_API_BASE_URL=https://your-backend-domain/api
   ```

5. Deploy the frontend and update the backend `CORS_ORIGIN` with the final Vercel domain.

### Recommended Order

1. Deploy the backend first on Render or Railway.
2. Copy the live backend URL.
3. Deploy the frontend on Vercel using that backend URL in `VITE_API_BASE_URL`.
4. Update `CORS_ORIGIN` on the backend to the final Vercel frontend URL.
5. Retest login, detection, reports, and dashboard analytics in production.
