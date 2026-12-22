import mongoose from 'mongoose';

const MONGODB_URL = process.env.MONGODB_URI;

if (!MONGODB_URL) {
    throw new Error('MONGODB_URI is not defined');
};

let cashed = global.mongoose;

if (!cashed) {
    cashed = global.mongoose = {
        conn: null,
        promise: null
    }
};

const connect = async () => {
    if (cashed.conn) {
        return cashed.conn;
    };

    if (!cashed.promise) {
        cashed.promise = mongoose.connect(MONGODB_URL);
    }
  try {
    cashed.conn = await cashed.promise;
    console.log('Connected to MongoDB');
  } catch (error) {
    cashed.promise = null;
    throw error;
  }
  return cashed.conn;
};

export default connect;