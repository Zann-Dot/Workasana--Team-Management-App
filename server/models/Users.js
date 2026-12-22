import mongoose from "mongoose";
import { capitalizeEach } from "../utilis/capitalize.js";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true, set: capitalizeEach },

    email: {
        type: String,
        required: true,
        unique: true,
        match: [/^[^\s@]+@[^\s@]+\.com$/i, "Please provide a valid .com email address."],
    },

    password: { type: String, required: true },

    team: { type: mongoose.Types.ObjectId, ref: "Teams" },

    role: { type: String, set: capitalizeEach }
}, { timestamps: true });
const Users = mongoose.model("User", userSchema);
export default Users
