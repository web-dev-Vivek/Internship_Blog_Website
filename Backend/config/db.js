import mongoose from 'mongoose'

const ConnectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.log("Error connecting to mongodb:", error.message);
        throw error;
    }
}

export default ConnectDB    