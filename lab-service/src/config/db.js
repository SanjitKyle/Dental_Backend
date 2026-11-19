import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb+srv://kylefront74_db_user:ZkVygiRH8VLigqmr@cluster0.o0leu0w.mongodb.net/dental_lab_orders?retryWrites=true&w=majority&appName=Cluster0';
        await mongoose.connect(mongoUri);
        console.log('[lab-service] MongoDB connected successfully');
    } catch (err) {
        console.error('[lab-service] MongoDB connection failed:', err.message);
    }
};

export default connectDB;
