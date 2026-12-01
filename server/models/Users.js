import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    team: { type: mongoose.Types.ObjectId, ref: "Teams", required: true }
}, { timestamps: true });
const Users = mongoose.model("User", userSchema);
export default Users
