import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

let dbConnection = null;

export async function connectToDatabase() {
  if (dbConnection) return dbConnection;
  
  try {
    await client.connect();
    dbConnection = client.db('finpilot');
    return dbConnection;
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    throw error;
  }
}
