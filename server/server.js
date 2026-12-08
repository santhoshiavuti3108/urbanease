require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const seedDatabaseIfEmpty = require('./seed/seedData');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedDatabaseIfEmpty();
    app.listen(PORT, () => {
      console.log(`UrbanEase API server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start UrbanEase server:', error.message);
    process.exit(1);
  }
};

startServer();
