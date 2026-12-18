import mongoose from 'mongoose';

// Mongoose 8 clean connection (zero deprecated useNewUrlParser / useUnifiedTopology flags)
export async function connectDatabase(uri: string): Promise<void> {
  if (!uri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }
  await mongoose.connect(uri);
}
