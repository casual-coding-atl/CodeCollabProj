import 'dotenv/config';
import mongoose from 'mongoose';

/**
 * Single shared Mongoose connection for the whole server runtime.
 *
 * TanStack Start server functions can each execute independently, so we cache
 * the connection promise on `globalThis` to avoid opening a new pool per call
 * (and to survive dev HMR). Points at the SAME MongoDB the legacy Express
 * server uses — this migration is a transport change, not a data migration.
 */
const MONGODB_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://localhost:27017/codecollabproj';

interface GlobalWithMongoose {
  __ccpMongoose?: Promise<typeof mongoose>;
}
const g = globalThis as unknown as GlobalWithMongoose;

export function connectDB(): Promise<typeof mongoose> {
  if (!g.__ccpMongoose) {
    g.__ccpMongoose = mongoose.connect(MONGODB_URI).then(
      (m) => {
        // eslint-disable-next-line no-console
        console.log('[web] MongoDB connected');
        return m;
      },
      (err) => {
        // Forget a failed attempt, or one unreachable-database moment at boot
        // is cached as a rejected promise and fails every request until the
        // process is restarted.
        g.__ccpMongoose = undefined;
        throw err;
      },
    );
  }
  return g.__ccpMongoose;
}

/** GridFS bucket for avatar images — Mongo-backed, so no filesystem/volume needed. */
export async function getAvatarBucket() {
  await connectDB();
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB connection not ready');
  return new mongoose.mongo.GridFSBucket(db, { bucketName: 'avatars' });
}
