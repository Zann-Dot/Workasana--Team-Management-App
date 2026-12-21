import BarChart from "@/components/charts/BarChart"
import DoughnutChart from "@/components/charts/DoughnutChart"
import LineChart from "@/components/charts/LineChart"
import PieChart from "@/components/charts/PieChart"
import { Badge } from "@/components/ui/badge"
import { useMediaQuery } from "@/hooks/useMediaQuery"
import {
   useClosedByProjects,
   useClosedByTeams,
   useClosedByUsers,
   useGetLastWeekReport,
   usePendingTasksReport,
} from "@/hooks/useReports"
import {
   ChartBarIcon,
   ChartDonutIcon,
   ChartLineIcon,
   ChartPieIcon,
} from "@phosphor-icons/react"
import {
   Chart as ChartJS,
   CategoryScale,
   LinearScale,
   BarElement,
   Title,
   Tooltip,
   Legend,
   ArcElement,
   PointElement,
   LineElement,
   type ChartData,
} from "chart.js"

ChartJS.register(
   CategoryScale,
   LinearScale,
   BarElement,
   PointElement,
   LineElement,
   Title,
   Tooltip,
   Legend,
   ArcElement
)

export function WeeklyTasksPieChart({ lastWeek, pieData }: {
   lastWeek?: {
      date: string;
      count: number;
   }[] | undefined,
   pieData: ChartData<"pie", number[] | undefined>
}) {
   const totalCompleted = (lastWeek ?? []).reduce(
      (sum, item) => sum + (item.count ?? 0),
      0
   );

   if (totalCompleted <= 0) {
      return (
         <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed p-6 text-center">
            <p className="text-sm font-medium text-foreground">
               No completed tasks in this period
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
               Completed task counts will appear here once tasks are finished.
            </p>
         </div>
      );
   }

   return <PieChart data={pieData} />;
}

export default function Reports() {
   const {
      data: lastWeek,
      isError: isLastWeekError,
      isLoading: isLastWeekLoading,
   } = useGetLastWeekReport()
   const {
      data: pendingReport,
      isError: isPendingError,
      isLoading: isPendingLoading,
   } = usePendingTasksReport()
   const {
      data: closedByTeams,
      isError: isClosedByTeamsError,
      isLoading: isClosedByTeamsLoading,
   } = useClosedByTeams()
   const {
      data: closedByUsers,
      isError: isClosedByUsersError,
      isLoading: isClosedByUsersLoading,
   } = useClosedByUsers()
   const {
      data: closedByProjects,
      isError: isClosedByProjectsError,
      isLoading: isClosedByProjectsLoading,
   } = useClosedByProjects()

   const isDesktop = useMediaQuery("(min-width: 900px)")
   const isMobile = useMediaQuery("(max-width: 500px)")

   const colorCode = [
      "#668DFB",
      "#2159F4",
      "#071DE6",
      "#0416B6",
      "#002485",
      "#000B71",
      "#04184E",
      "#FFB619",
   ]

   const doughnutData: ChartData<"doughnut", string[] | undefined> = {
      labels: closedByProjects?.map((cp) => cp.project),
      datasets: [
         {
            label: "Tasks Completed",
            data: closedByProjects?.map((cp) => cp.tasksClosed),
            backgroundColor: colorCode.map((hex, i) => {
               const INACTIVE_COLOR = "#A8B1C3"
               const count = closedByProjects?.[i]?.tasksClosed ?? 0
               return Number(count) > 0 ? hex : INACTIVE_COLOR
            }),
            borderWidth: 0,
            spacing: 3,
            spacingMode: "parallel",
            hoverOffset: 10,
         },
      ],
   }

   const lineData: ChartData<"line", string[] | undefined> = {
      labels: closedByTeams?.map((ct) => ct.team),
      datasets: [
         {
            label: "Tasks completed",
            data: closedByTeams?.map((ct) => ct.tasksClosed),
            backgroundColor: "#071DE6",
            borderColor: "rgb(53, 162, 235)",
         },
      ],
   }

   const barData: ChartData<"bar", (number | undefined)[]> = {
      labels: ["Task Pending Count", "Total Days Pending"],
      datasets: [
         {
            label: "Count",
            data: [
               pendingReport?.pendingTasksCount,
               pendingReport?.totalDaysPending,
            ],
            backgroundColor: ["#1651F3", "#FFB619"],
            borderRadius: 12,
         },
      ],
   }

   const barData2: ChartData<"bar", string[] | undefined> = {
      labels: closedByUsers?.map((cu) => cu.name),
      datasets: [
         {
            label: "Task Completed",
            data: closedByUsers?.map((cu) => cu.tasksClosed),
            backgroundColor: closedByUsers?.map((user, index) => {
               return (Number(user.tasksClosed) ?? 0) > 0
                  ? colorCode[index % colorCode.length]
                  : "#A8B1C3"
            }),
            borderRadius: 9,
            barThickness: isDesktop ? 100 : (isMobile ? 25 : 50),
         },
      ],
   }

   const nonZeroCount = (lastWeek ?? []).filter((v) => v.count > 0).length;
   const pieData: ChartData<"pie", number[] | undefined> = {
      labels: lastWeek?.map((dp) => dp.date),
      datasets: [
         {
            label: "Task completed",
            data: lastWeek?.map(dp => dp.count),
            backgroundColor: colorCode.map((hex, i) => {
               const INACTIVE_COLOR = "#A8B1C3"
               const count = lastWeek?.[i]?.count ?? 0
               return count > 0 ? hex : INACTIVE_COLOR
            }),
            borderWidth: 0,
            spacing: nonZeroCount > 1 ? 2 : 0,
            spacingMode: "parallel",
            hoverOffset: 10,
         },
      ],
   }

   const CHART_CONFIG = [
      {
         icon: <ChartPieIcon className="h-5 w-5" />,
         title: "Completed Work Last Week",
         subTitle: "Share of closed tasks across the past seven days",
         badge: "Pie Chart",
         component: <WeeklyTasksPieChart lastWeek={lastWeek} pieData={pieData} />,
         isError: isLastWeekError,
         isLoading: isLastWeekLoading,
         error: "No last week data available.",
      },
      {
         icon: <ChartBarIcon className="h-5 w-5" />,
         title: "Pending Workload & Backlog Days",
         subTitle: "Comparison of tasks pending against total pending days",
         badge: "Bar Chart",
         component: <BarChart data={barData} />,
         isError: isPendingError,
         isLoading: isPendingLoading,
         error: "No pending workload data available.",
      },
      {
         icon: <ChartLineIcon className="h-5 w-5" />,
         title: "Closed Tasks by Team",
         subTitle: "Completed task volume broken down by team",
         badge: "Bar Chart",
         component: <LineChart data={lineData} />,
         isError: isClosedByTeamsError,
         isLoading: isClosedByTeamsLoading,
         error: "No team data available.",
      },
      {
         icon: <ChartDonutIcon className="h-5 w-5" />,
         title: "Closed Tasks by Project",
         subTitle: "Completed task distribution across projects",
         badge: "Doughnut Chart",
         component: <DoughnutChart data={doughnutData} />,
         isError: isClosedByProjectsError,
         isLoading: isClosedByProjectsLoading,
         error: "No project data available.",
      },
   ]

   return (
      <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
         <div className="grid grid-cols-1 gap-6 p-4 lg:grid-cols-2">
            {CHART_CONFIG.map((cfg, i) => {
               return (
                  <div
                     key={i}
                     className="group relative overflow-clip rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition-all duration-300 hover:shadow-md dark:border-gray-700/60 dark:bg-gray-800/80"
                  >
                     <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3.5 dark:border-gray-700/60">
                        <div className="flex items-center gap-2.5">
                           <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-primary dark:bg-blue-900/40 dark:text-blue-500">
                              {cfg.icon}
                           </div>
                           <div>
                              <h3 className="text-base font-bold text-gray-900 max-[400px]:text-sm dark:text-white">
                                 {cfg.title}
                              </h3>
                              <p className="text-xs text-nowrap text-gray-500 max-[400px]:text-[10px] dark:text-gray-400">
                                 {cfg.subTitle}
                              </p>
                           </div>
                        </div>
                        <Badge className="bg-blue-100 hidden md:block text-nowrap text-primary dark:bg-blue-900/40 dark:text-blue-500">
                           {cfg.badge}
                        </Badge>
                     </div>
                     {cfg.isLoading ? (
                        <div className="flex h-75 shimmer items-center justify-center text-sm text-gray-400 shimmer-duration-3000">
                           Loading charts <ChartBarIcon className="ms-1" />
                        </div>
                     ) : (
                        <>
                           {!cfg.isError ? (
                              cfg.component
                           ) : (
                              <div className="flex h-75 items-center justify-center text-xs text-gray-400">
                                 {cfg.error}
                              </div>
                           )}
                        </>
                     )}
                  </div>
               )
            })}

            <div className="group relative overflow-clip rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition-all duration-300 hover:shadow-md lg:col-span-2 dark:border-gray-700/60 dark:bg-gray-800/80">
               <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3.5 dark:border-gray-700/60">
                  <div className="flex items-center gap-2.5">
                     <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-primary dark:bg-blue-900/40 dark:text-blue-500">
                        <ChartBarIcon className="h-5 w-5" />
                     </div>
                     <div>
                        <h3 className="text-base font-bold text-gray-900 max-[400px]:text-sm dark:text-white">
                           Closed Tasks by User
                        </h3>
                        <p className="text-xs text-gray-500 max-[400px]:text-[10px] dark:text-gray-400">
                           Completed task volume broken down by each user
                        </p>
                     </div>
                  </div>
                  <Badge className="hidden md:block bg-blue-100 text-nowrap text-primary dark:bg-blue-900/40 dark:text-blue-500">
                     Bar Chart
                  </Badge>
               </div>
               {isClosedByUsersLoading ? (
                  <div className="flex h-75 shimmer items-center justify-center text-sm text-gray-400 shimmer-duration-3000">
                     Loading charts <ChartBarIcon className="ms-1" />
                  </div>
               ) : (
                  <>
                     {!isClosedByUsersError ? (
                        <BarChart data={barData2} />
                     ) : (
                        <div className="flex h-75 items-center justify-center text-xs text-gray-400">
                           No users data available
                        </div>
                     )}
                  </>
               )}
            </div>
         </div>
      </div>
   )
}
