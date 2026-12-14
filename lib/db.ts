import mongoose from 'mongoose'

declare global {
  var _mongooseConn: typeof mongoose | null
  var _mongoosePromise: Promise<typeof mongoose> | null
}

let cached = {
  conn: global._mongooseConn || null,
  promise: global._mongoosePromise || null,
}

export async function connectDB() {
  // Already connected
  if (mongoose.connection.readyState === 1) {
    return mongoose
  }

  // Stale / error state — reset cache and reconnect fresh
  if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 3) {
    cached.conn = null
    cached.promise = null
    global._mongooseConn = null
    global._mongoosePromise = null
  }

  if (cached.conn) return cached.conn

  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('❌ MONGODB_URI is not defined in environment variables!')
    throw new Error('MONGODB_URI is not defined. Please add it to .env.local file.')
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      connectTimeoutMS: 15000,
      maxPoolSize: 10,
      bufferCommands: false,
    })
    global._mongoosePromise = cached.promise
  }

  try {
    cached.conn = await cached.promise
    global._mongooseConn = cached.conn
    console.log('✅ MongoDB connected!')
  } catch (e) {
    cached.promise = null
    cached.conn = null
    global._mongoosePromise = null
    global._mongooseConn = null
    console.error('❌ MongoDB connection error:', e)
    throw e
  }

  return cached.conn
}
