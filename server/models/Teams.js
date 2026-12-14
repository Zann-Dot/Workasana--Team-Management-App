import mongoose from "mongoose";
import { capitalizeEach } from "../utilis/capitalize.js";

const teamSchema = new mongoose.Schema({
    name: {
        type: String,
        unique: true,
        set: capitalizeEach
    },
    description: { type: String },
    members: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Users",
        }
    ]
}, { timestamps: true });
const Teams = mongoose.model("Teams", teamSchema);
export default Teams;
