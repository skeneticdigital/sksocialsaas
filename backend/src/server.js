const app = require('./app');
const env = require('./config/env');
const { testConnection } = require('./config/db');

async function startServer() {
  try {
    await testConnection();
    console.log(`[DB] Connected to MySQL database "${env.db.name}"`);
  } catch (err) {
    console.warn(`[DB] Warning: Could not connect to MySQL yet (${err.message}).`);
    console.warn('[DB] Configure backend/.env and run "npm run db:init" to initialize the schema.');
  }

  app.listen(env.port, () => {
    console.log(`[API] Skenetic Social AI backend running on http://localhost:${env.port}`);
  });
}

startServer();
