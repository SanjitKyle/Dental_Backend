// config entry point for doctor-service
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();
const connectDb=async()=>{
    try{
        const uri = process.env.MONGO_URL || process.env.MONGO_URI || process.env.MONGODB_URI;
        if (!uri) {
            throw new Error("No MongoDB connection URI found in environment (checked MONGO_URL, MONGO_URI, MONGODB_URI)");
        }
        const conn=await mongoose.connect(uri);
        console.log(`MongoDB connected: ${conn.connection.host}`);
    }catch(error)
    {
        console.error('Error connecting to MongoDB:', error.message || error);
    }
}
export default connectDb;
