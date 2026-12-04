import express from "express";
import validatePayload from "../middleware/validatePayload.js";
import Projects from "../models/Projects.js";
import Tasks from "../models/Task.js";

const projectRouter = express.Router();
projectRouter.post("/projects", validatePayload, async (req, res) => {
    try {
        const { projectId } = req.query;
        if (projectId) {
            const updateProject = await Projects.findByIdAndUpdate(projectId, req.body, { new: true });
            if (!updateProject)
                return res.status(400).json({
                    success: false,
                    error: "Cannot update project details, try again later.",
                });

            res.json({
                success: true,
                message: "Successfully updated project's details",
                updateProject,
            });
        } else {
            const newProject = await Projects.create(req.body);
            if (!newProject)
                return res.status(400).json({
                    success: false,
                    error: "Cannot create project, try again later.",
                });

            res.json({
                success: true,
                message: "Successfully created new project",
                newProject,
            });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

projectRouter.get("/projects", async (req, res) => {
    try {
        const query = {};
        const { status, priority, tId, sortByDueDate, search, view } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit);
        let sort = { createdAt: -1 };

        if (search) {
            const searchTerm = search.trim();
            const searchRegex = { $regex: searchTerm, $options: "i" };
            query.name = searchRegex;
        }

        if (tId) query.teamId = tId.trim()
        if (view) query.status = { $ne: "completed" };
        if (status) query.status = status.trim().toLowerCase();
        if (priority) query.priority = priority.trim().toLowerCase();
        if (sortByDueDate && (query.status !== "completed" || !query.status)) {
            if (!query.status) query.status = { $ne: "completed" };
            sort = { dueOn: sortByDueDate };
        }

        const [projects, totalProjects] = await Promise.all([
            Projects.find(query)
                .populate("teamId")
                .sort(sort)
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Projects.countDocuments(query),
        ]);

        if (!projects) return res.status(404).json({ error: "No projects found" });

        res.json({
            totalProjects,
            projects,
            totalPages: Math.ceil(totalProjects / limit),
            currentPage: page,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

projectRouter.get("/projects/:projectId", async (req, res) => {
    try {
        const project = await Projects.findById(req.params.projectId).populate("teamId").lean();
        if (!project) return res.status(404).json({ error: "No project found" });
        res.json(project);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

projectRouter.delete("/projects/:projectId", async (req, res) => {
    try {
        const [tasks, project] = await Promise.allSettled([
            Tasks.deleteMany({ project: req.params.projectId }),
            Projects.findByIdAndDelete(req.params.projectId)
        ]);
        if (!project)
            return res.status(404).json({ error: "Cannot delete project." })
        res.json({
            success: true,
            message: "Project deleted successfully.",
            project,
            taskCount: tasks.value
        })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})
export default projectRouter;
