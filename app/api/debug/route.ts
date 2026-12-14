import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import mongoose from 'mongoose'

export async function GET() {
  const uri = process.env.MONGODB_URI
  const jwtSecret = process.env.JWT_SECRET
  const nodeEnv = process.env.NODE_ENV

  if (!uri) {
    return NextResponse.json({
      status: 'ERROR',
      error: 'MONGODB_URI is not set in environment variables',
      hint: 'Create .env.local in project root with MONGODB_URI=mongodb+srv://...',
      env: {
        NODE_ENV: nodeEnv || 'not set',
        JWT_SECRET: jwtSecret ? '✅ set' : '❌ missing',
        MONGODB_URI: '❌ missing',
      },
    }, { status: 500 })
  }

  const maskedUri = uri.replace(/:([^@]+)@/, ':****@')

  try {
    await connectDB()
    return NextResponse.json({
      status: '✅ Connected successfully!',
      uri: maskedUri,
      dbName: mongoose.connection.db?.databaseName,
      readyState: mongoose.connection.readyState,
      env: {
        NODE_ENV: nodeEnv || 'not set',
        JWT_SECRET: jwtSecret ? '✅ set' : '❌ missing',
        MONGODB_URI: '✅ set',
      },
    })
  } catch (e: any) {
    return NextResponse.json({
      status: '❌ Connection FAILED',
      uri: maskedUri,
      error: e.message,
      code: e.code,
      hint: e.message?.includes('bad auth') || e.message?.includes('Authentication failed')
        ? '❗ Wrong password — Atlas > Security > Database Access > Edit User > Change Password'
        : e.message?.includes('IP') || e.message?.includes('whitelist') || e.message?.includes('ECONNREFUSED')
        ? '❗ IP not whitelisted — Atlas > Security > Network Access > Add 0.0.0.0/0'
        : 'Check MongoDB Atlas credentials, network access, and connection string',
      env: {
        NODE_ENV: nodeEnv || 'not set',
        JWT_SECRET: jwtSecret ? '✅ set' : '❌ missing',
        MONGODB_URI: '✅ set (but connection failed)',
      },
    }, { status: 500 })
  }
}
