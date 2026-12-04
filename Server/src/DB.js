const mongoose = require('mongoose');

let connectionPromise;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (mongoose.connection.readyState === 2 && connectionPromise) {
        return connectionPromise;
    }

    if (!process.env.MONGO_URI) {
        const error = new Error('MONGO_URI is missing from environment variables');
        console.error('MongoDB connection failed:', error.message);
        throw error;
    }

    connectionPromise = mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 10000,
        })
        .then(() => {
            console.log('MongoDB connected successfully');
            return mongoose.connection;
        })
        .catch((error) => {
            connectionPromise = null;
            console.error('MongoDB connection failed:', error.message);
            throw error;
        });

    return connectionPromise;
};

module.exports = connectDB;
