import mongoose, { connection } from "mongoose";
import dotenv from "dotenv";
dotenv.config();
const MONGODB_URI = process.env.MONGODB_URI;
let connectionPromise = null;
async function connectDB() {
    if (connection.readyState === 1) return;

    if (!connectionPromise) {
        connectionPromise = mongoose
            .connect(MONGODB_URI)
            .then((m) => {
                console.log("connected to database");
                return m;
            })
            .catch((error) => {
                connectionPromise = null;
                throw error;
            });
    }

    await connectionPromise;
}

export default connectDB
