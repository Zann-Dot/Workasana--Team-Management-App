import express from "express";
import Tasks from "../models/Task.js";
import validatePayload from "../middleware/validatePayload.js";
import authenticateToken from "../middleware/authenticateToken.js";
import validateReferences from "../middleware/validateReferences.js";
import filterQuery from "../middleware/filterQuery.js";
const taskRouter = express.Router();

taskRouter.post("/tasks", authenticateToken, validatePayload, validateReferences, async (req, res) => {
   try {
      const taskId = req.query.id?.trim();
      const { tags, status } = req.body;
      const completedAt = status === "completed" ? new Date() : null;

      if (Array.isArray(tags) && tags.length > 3)
         return res.status(400).json({ error: "Cannot add more than 3 tags." });

      if (taskId) {
         const task = await Tasks.findByIdAndUpdate(
            taskId,
            { ...req.body, completedAt },
            { new: true },
         );
         if (!task) return res.status(400).json({ error: "Something went wrong, cannot update task" });

         res.json({
            success: true,
            message: "Successfully updated task.",
            updatedTask: task,
         });
      } else {
         const newTask = await Tasks.create({ ...req.body, completedAt });
         if (!newTask)
            return res.status(400).json({ error: "Something went wrong, cannot create the task" });

         res.json({
            success: true,
            message: "Successfully created task.",
            newTask,
         });
      }
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

taskRouter.get("/tasks", filterQuery, async (req, res) => {
   try {
      const filters = req.filterQueries;
      const { ttc, priority } = req.query;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit);
      let sort = { createdAt: -1 };
      if (ttc && (filters.status !== "completed" || !filters.status)) {
         if (!filters.status) filters.status = { $ne: "completed" };
         sort = { timeToComplete: ttc };
      }

      if (priority) {
         sort = { priorityWeight: priority };
      }

      const [totalTasks, tasks] = await Promise.all([
         Tasks.countDocuments(filters),
         Tasks.find(filters)
            .sort(sort)
            .skip((page - 1) * limit)
            .limit(limit)
            .populate(["owners", "team", "project"])
            .lean(),
      ]);

      if (!tasks) return res.status(404).json({ error: "No tasks found." });
      res.json({
         totalTasks,
         tasks,
         totalPages: Math.ceil(totalTasks / limit),
         currentPage: page,
      });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

taskRouter.get("/tasks/:taskId", async (req, res) => {
   try {
      const task = await Tasks.findById(req.params.taskId).populate(["owners", "project", "team"])
      if (!task)
         return res.status(404).json({ error: "Task details not found" })
      res.json(task)
   } catch (error) {
      res.status(500).json({ error: error.message })
   }
})

taskRouter.delete("/tasks", async (req, res) => {
   try {
      const { taskId } = req.body;

      if (!Array.isArray(taskId) || taskId.length === 0)
         return res.status(400).json({ error: "Provide atleast 1 task ID" });

      const objectIds = taskId.map((id) => new Types.ObjectId(id));
      const deletedTasks = await Tasks.deleteMany({ _id: { $in: objectIds } });

      if (deletedTasks.deletedCount === 0) return res.status(404).json({ error: "No task deleted" });

      const message = `${deletedTasks.deletedCount} ${deletedTasks.deletedCount === 1 ? "task" : "tasks"} deleted successfully.`;
      res.json({
         success: true,
         message,
         deletedTasks,
      });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

export default taskRouter;
