// Entry point — connects to MySQL then starts the HTTP server.

require('dotenv').config();
const app                  = require('./app');
const { testConnection }   = require('./config/db');

const PORT = process.env.PORT || 3000;

const start = async () => {
  await testConnection();
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`   Base URL: http://localhost:${PORT}/api/v1/quantities`);
  });
};

start();