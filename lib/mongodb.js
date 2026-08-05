import mongoose from 'mongoose';

/**
 * Ensure Node.js uses Google & Cloudflare DNS for SRV queries on Windows
 */
try {
  const dns = require('node:dns');
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://ia64744_db_user:UpqDoyYDVQO900ku@bbhcluster.eckhqah.mongodb.net/biswas_battery_house?retryWrites=true&w=majority';

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }

  // Configure DNS servers
  try {
    const dns = require('node:dns');
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch (e) {}

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    };

    const connectWithRetry = async () => {
      try {
        return await mongoose.connect(MONGODB_URI, opts);
      } catch (firstErr) {
        // If initial SRV resolution experiences DNS delay on startup, retry after 200ms
        try {
          const dns = require('node:dns');
          dns.setServers(['8.8.8.8', '1.1.1.1']);
        } catch (e) {}
        await new Promise((resolve) => setTimeout(resolve, 200));
        return await mongoose.connect(MONGODB_URI, opts);
      }
    };

    cached.promise = connectWithRetry().then((mongooseInstance) => {
      console.log('Successfully connected to MongoDB Atlas Cloud - Biswas Battery House');
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('MongoDB Atlas Connection Error:', e.message);
    throw e;
  }

  return cached.conn;
}

export default dbConnect;
