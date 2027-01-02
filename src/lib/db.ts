import mongoose from "mongoose";

// Enlist all model operations inside connection.transaction, including history writes.
mongoose.set("transactionAsyncLocalStorage", true);

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/live-quiz-companion";

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable inside .env.local");
}

type DatabaseCache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const shared = globalThis as typeof globalThis & { mongoose?: DatabaseCache };
const cached: DatabaseCache = shared.mongoose ??= { conn: null, promise: null };

async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default connectToDatabase;
