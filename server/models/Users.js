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

    password: {
        type: String,
        required: true,
        match: [
            /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/,
            "Password must be at least 8 characters long and include an uppercase letter, a lowercase letter, a number, and a special character.",
        ],
    },

    team: { type: mongoose.Types.ObjectId, ref: "Teams" },

    role: { type: String, set: capitalizeEach }
}, { timestamps: true });
const Users = mongoose.model("User", userSchema);
export default Users
