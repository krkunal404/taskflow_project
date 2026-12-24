import mongoose from 'mongoose';

let listenersRegistered = false;

/**
 * Connect to MongoDB using the provided URI or process.env.MONGO_URI.
 * @param {string} [uri=process.env.MONGO_URI]
 * @returns {Promise<typeof mongoose>}
 */
export async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });

    listenersRegistered = true;
  }

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  if (process.env.NODE_ENV !== 'test') {
    console.log(`MongoDB connected: ${conn.connection.host}`);
  }

  return conn;
}

/**
 * Gracefully close the active MongoDB connection.
 * @returns {Promise<void>}
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
