import crypto from 'crypto';
if (!globalThis.crypto) {
    globalThis.crypto = crypto;
}

import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();
dotenv.config({ path: new URL('../../.env', import.meta.url) });
export const Connect=async()=>{
    try{
      const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.MONGO_URL;
      if (!uri) {
        throw new Error("No MongoDB connection URI found for invoice-service (checked MONGO_URI, MONGODB_URI, MONGO_URL)");
      }
      const res=await mongoose.connect(uri);
      if(res){
        console.log('invoice  mongodb successfully connected')
      }
    }catch(error)
    {
        console.error('Invoice mongodb connection error:', error.message || error);
    }
}