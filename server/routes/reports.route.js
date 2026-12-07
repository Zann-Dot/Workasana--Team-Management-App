import express from "express";
import {
   eachDayOfInterval,
   endOfDay,
   endOfMonth,
   endOfToday,
   endOfWeek,
   format,
   startOfDay,
   startOfMonth,
   startOfToday,
   startOfWeek,
   subWeeks,
} from "date-fns";
import Tasks from "../models/Task.js";
import Projects from "../models/Projects.js";
import Teams from "../models/Teams.js";
import Users from "../models/Users.js";
const reportRouter = express.Router();

reportRouter.get("/reports/dashboard", async (req, res) => {
   const thisYear = new Date().getFullYear();
   const startDate = new Date(`${thisYear}-01-01T00:00:00.000Z`);
   const endDate = new Date(`${thisYear + 1}-01-01T00:00:00.000Z`);
   try {
      const [report] = await Tasks.aggregate([
         {
            $match: {
               createdAt: {
                  $gte: startDate,
                  $lt: endDate,
               },
            },
         },
         {
            $facet: {
               tasksCompletedSummary: [
                  { $match: { status: "completed" } },
                  { $count: "count" },
               ],

               inProgressSummary: [
                  { $match: { status: { $ne: "completed" } } },
                  { $count: "count" },
               ],

               overdueSummary: [
                  {
                     $match: {
                        status: { $ne: "completed" },
                        dueDate: { $lt: new Date() }
                     },
                  },
                  { $count: "overdue" },
               ],

               tasksCompletedThisWeekSummary: [
                  {
                     $match: {
                        status: "completed",
                        completedAt: {
                           $gte: startOfWeek(new Date()),
                           $lt: endOfWeek(new Date()),
                        },
                     },
                  },
                  { $count: "count" },
               ],

               tasksDueTodaySummary: [
                  {
                     $match: {
                        status: { $ne: "completed" },
                        dueDate: {
                           $gte: startOfToday(),
                           $lt: endOfToday(),
                        },
                     },
                  },
                  { $count: "count" },
               ],
            },
         },
         {
            $project: {
               tasksCompleted: {
                  $ifNull: [{ $arrayElemAt: ["$tasksCompletedSummary.count", 0] }, 0],
               },
               inProgress: {
                  $ifNull: [{ $arrayElemAt: ["$inProgressSummary.count", 0] }, 0],
               },
               overdue: {
                  $ifNull: [{ $arrayElemAt: ["$overdueSummary.overdue", 0] }, 0],
               },
               tasksCompletedThisWeek: {
                  $ifNull: [
                     { $arrayElemAt: ["$tasksCompletedThisWeekSummary.count", 0] },
                     0,
                  ],
               },
               tasksDueToday: {
                  $ifNull: [{ $arrayElemAt: ["$tasksDueTodaySummary.count", 0] }, 0],
               },
            },
         },
      ]);

      const [projects] = await Projects.aggregate([
         {
            $match: {
               createdAt: {
                  $gte: startDate,
                  $lt: endDate,
               },
            },
         },
         {
            $facet: {
               totalProjectsSummary: [{ $count: "count" }],

               projectsThisMonthSummary: [
                  {
                     $match: {
                        createdAt: {
                           $gte: startOfMonth(new Date()),
                           $lt: endOfMonth(new Date()),
                        },
                     },
                  },
                  { $count: "count" },
               ],
            },
         },
         {
            $project: {
               totalProjects: {
                  $ifNull: [{ $arrayElemAt: ["$totalProjectsSummary.count", 0] }, 0],
               },
               projectsThisMonth: {
                  $ifNull: [
                     { $arrayElemAt: ["$projectsThisMonthSummary.count", 0] },
                     0,
                  ],
               },
            },
         },
      ]);

      if (report == null)
         return res.status(404).json({ error: "No dashboard reports found." });
      res.json({ ...report, ...projects });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

reportRouter.get("/reports/upcoming-deadlines", async (req, res) => {
   try {
      const now = new Date();
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 86400000);

      const upcomingTasks = await Tasks.aggregate([
         {
            $match: {
               status: { $ne: "completed" },
               dueDate: {
                  $gte: now,
                  $lte: sevenDaysFromNow,
               },
            },
         },
         {
            $project: {
               _id: 0,
               type: { $literal: "task" },
               name: "$name",
               priority: "$priority",
               dueDate: "$dueDate",
            },
         },
      ]);

      const upcomingProjects = await Projects.aggregate([
         {
            $match: {
               status: { $ne: "completed" },
               dueOn: {
                  $gte: now,
                  $lte: sevenDaysFromNow,
               },
            },
         },
         {
            $project: {
               _id: 0,
               type: { $literal: "project" },
               name: "$name",
               priority: "$priority",
               dueDate: "$dueDate",
            },
         },
      ]);

      const upcomingDeadlines = [...upcomingTasks, ...upcomingProjects];
      res.json(upcomingDeadlines);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

reportRouter.get("/reports/overdues", async (req, res) => {
   const now = new Date();
   try {
      const report = await Tasks.aggregate([
         {
            $match: {
               status: { $ne: "completed" },
               dueDate: { $lt: now }
            }
         },
         {
            $lookup: {
               from: "teams",
               localField: "team",
               foreignField: "_id",
               as: "teamDoc",
            },
         },
         {
            $lookup: {
               from: "users",
               localField: "owners",
               foreignField: "_id",
               as: "ownerDocs",
            },
         },
         {
            $project: {
               _id: 1,
               name: 1,
               team: { $arrayElemAt: ["$teamDoc.name", 0] },
               owners: "$ownerDocs.name",
            },
         },
      ]);
      res.json(report);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});


reportRouter.get("/reports/last-week", async (req, res) => {
   const lastWeek = subWeeks(new Date(), 1);
   const start = startOfDay(lastWeek);
   const end = endOfDay(new Date());

   try {
      const report = await Tasks.aggregate([
         {
            $match: {
               status: "completed",
               completedAt: {
                  $gte: start,
                  $lte: end,
               },
            },
         },
         {
            $group: {
               _id: {
                  $dateToString: {
                     format: "%Y-%m-%d",
                     date: "$completedAt",
                  },
               },
               count: { $sum: 1 },
            },
         },
         {
            $sort: { _id: 1 },
         },
         {
            $project: {
               _id: 0,
               date: "$_id",
               count: 1,
            },
         },
      ]);

      const countByDate = new Map(report.map((item) => [item.date, item.count]));
      const fullReport = eachDayOfInterval({ start, end }).map((day) => {
         const date = format(day, "yyyy-MM-dd");
         return {
            date,
            count: countByDate.get(date) ?? 0,
         };
      });

      res.json(fullReport);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});



reportRouter.get("/reports/pending", async (req, res) => {
   try {
      const [report] = await Tasks.aggregate([
         {
            $match: {
               status: { $ne: "completed" },
            },
         },
         {
            $group: {
               _id: null,
               totalDaysPending: { $sum: "$timeToComplete" },
               pendingTasksCount: { $sum: 1 },
            },
         },
         {
            $project: {
               _id: 0,
               totalDaysPending: 1,
               pendingTasksCount: 1,
            },
         },
      ]);

      res.json(report ?? { totalDaysPending: 0, pendingTasksCount: 0 });
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});



reportRouter.get("/reports/closed-by-team", async (req, res) => {
   try {
      const report = await Teams.aggregate([
         {
            $lookup: {
               from: "tasks",
               let: { teamId: "$_id" },
               pipeline: [
                  {
                     $match: {
                        $expr: {
                           $and: [
                              { $eq: ["$team", "$$teamId"] },
                              { $eq: ["$status", "completed"] },
                           ],
                        },
                     },
                  },
               ],
               as: "completedTasks",
            },
         },
         {
            $project: {
               _id: 0,
               teamId: "$_id",
               team: "$name",
               tasksClosed: { $size: "$completedTasks" },
            },
         },
         {
            $sort: { tasksClosed: -1, team: 1 },
         },
      ]);

      res.json(report);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

reportRouter.get("/reports/closed-by-owner", async (req, res) => {
   try {
      const report = await Users.aggregate([
         {
            $lookup: {
               from: "tasks",
               let: { userId: "$_id" },
               pipeline: [
                  {
                     $match: {
                        $expr: {
                           $and: [
                              { $in: ["$$userId", { $ifNull: ["$owners", []] }] },
                              { $eq: ["$status", "completed"] },
                           ],
                        },
                     },
                  },
               ],
               as: "completedTasks",
            },
         },
         {
            $project: {
               _id: 0,
               ownerId: "$_id",
               name: "$name",
               email: "$email",
               tasksClosed: { $size: "$completedTasks" },
            },
         },
         {
            $sort: { tasksClosed: -1, name: 1 },
         },
      ]);

      res.json(report);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

reportRouter.get("/reports/closed-by-project", async (req, res) => {
   try {
      const report = await Projects.aggregate([
         {
            $lookup: {
               from: "tasks",
               let: { projectId: "$_id" },
               pipeline: [
                  {
                     $match: {
                        $expr: {
                           $and: [
                              { $eq: ["$project", "$$projectId"] },
                              { $eq: ["$status", "completed"] },
                           ],
                        },
                     },
                  },
               ],
               as: "completedTasks",
            },
         },
         {
            $project: {
               _id: 0,
               projectId: "$_id",
               project: "$name",
               tasksClosed: { $size: "$completedTasks" },
            },
         },
         {
            $sort: { tasksClosed: -1, project: 1 },
         },
      ]);

      res.json(report);
   } catch (error) {
      res.status(500).json({ error: error.message });
   }
});

export default reportRouter;
