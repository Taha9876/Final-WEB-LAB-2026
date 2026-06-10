const mongoose = require('mongoose');

/**
 * Connect to MongoDB using the URI from env.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pageturner_library';
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`[db] Connected to MongoDB: ${uri}`);
}

module.exports = connectDB;
