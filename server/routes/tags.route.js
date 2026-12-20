import express from "express";
import Tags from "../models/Tags.js";
const tagsRouter = express.Router();

tagsRouter.post("/tags", authenticateToken, async (req, res) => {
    try {
        const payload = req.body.payload;

        if (!Array.isArray(payload) || payload.length === 0) {
            return res.status(400).json({
                success: false,
                error: "payload must be a non-empty array of tag objects."
            });
        }

        const normalizedMap = new Map();

        for (const item of payload) {
            const rawName = typeof item === "string" ? item : item?.name;
            if (typeof rawName !== "string") continue;

            const trimmed = rawName.trim();
            if (!trimmed) continue;

            const key = trimmed.toLowerCase();
            if (!normalizedMap.has(key)) {
                normalizedMap.set(key, trimmed);
            }
        }

        const incomingNames = Array.from(normalizedMap.values());

        if (incomingNames.length === 0) {
            return res.status(400).json({
                success: false,
                error: "No valid tag names were provided."
            });
        }

        const existingTags = await Tags.find({
            name: { $in: incomingNames }
        })
            .collation({ locale: "en", strength: 2 })
            .select("name")
            .lean();

        const existingSet = new Set(
            existingTags.map((tag) => tag.name.trim().toLowerCase())
        );

        const tagsToCreate = incomingNames
            .filter((name) => !existingSet.has(name.toLowerCase()))
            .map((name) => ({ name }));

        let createdTags = [];

        if (tagsToCreate.length > 0) {
            createdTags = await Tags.insertMany(tagsToCreate, { ordered: false });
        }

        return res.status(201).json({
            success: true,
            message:
                createdTags.length > 0
                    ? `Created ${createdTags.length} new tag(s); skipped ${incomingNames.length - createdTags.length} existing tag(s).`
                    : "All submitted tags already exist. No new tags were created.",
            createdCount: createdTags.length,
            skippedCount: incomingNames.length - createdTags.length,
            data: createdTags
        });
    } catch (error) {
        if (error.code === 11000) {
            const insertedDocs = error.insertedDocs ?? [];
            return res.status(201).json({
                success: true,
                message: "Some tags were created, while concurrent duplicates were skipped.",
                createdCount: insertedDocs.length,
                data: insertedDocs
            });
        }

        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

tagsRouter.get("/tags", async (req, res) => {
    try {
        const tags = await Tags.find({}).lean();
        if (!tags) return res.status(404).json({ error: "No tags found" });
        res.json(tags);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
export default tagsRouter;
