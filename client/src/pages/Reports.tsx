import BarChart from "@/components/charts/BarChart"
import DoughnutChart from "@/components/charts/DoughnutChart"
import LineChart from "@/components/charts/LineChart"
import PieChart from "@/components/charts/PieChart"
import { Badge } from "@/components/ui/badge"
import { useClosedByProjects, useClosedByTeams, useClosedByUsers, useGetLastWeekReport, usePendingTasksReport } from "@/hooks/useReports"
import { ChartBarIcon, ChartDonutIcon, ChartLineIcon, ChartPieIcon } from "@phosphor-icons/react"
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

export default function Reports() {
   const { data: lastWeek } = useGetLastWeekReport()
   const { data: pendingReport } = usePendingTasksReport()
   const { data: closedByTeams } = useClosedByTeams()
   const { data: closedByProjects } = useClosedByProjects()
   const { data: closedByUsers } = useClosedByUsers()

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
      labels: closedByProjects?.map(cp => cp.project),
      datasets: [
         {
            label: "Tasks Completed",
            data: closedByProjects?.map(cp => cp.tasksClosed),
            backgroundColor: colorCode.map((hex, i) => {
               const INACTIVE_COLOR = "#A8B1C3"
               const count = closedByProjects?.[i]?.tasksClosed ?? 0
               return Number(count) > 0 ? hex : INACTIVE_COLOR
            }),
            borderWidth: 0,
            spacing: 3,
            spacingMode: "parallel",
            hoverOffset: 10
         }
      ]
   }

   const lineData = {
      labels: closedByTeams?.map(ct => ct.team),
      datasets: [
         {
            label: "Tasks completed",
            data: closedByTeams?.map(ct => ct.tasksClosed),
            backgroundColor: "#071DE6",
            borderColor: 'rgb(53, 162, 235)',
         },
      ]
   }

   const barData = {
      labels: ["Task Pending Count", "Total Days Pending"],
      datasets: [
         {
            label: "#",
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
      labels: closedByUsers?.map(cu => cu.name),
      datasets: [
         {
            label: "Task Completed",
            data: closedByUsers?.map(cu => cu.tasksClosed),
            backgroundColor: closedByUsers?.map((user, index) => {
               return (Number(user.tasksClosed) ?? 0) > 0
                  ? colorCode[index % colorCode.length]
                  : "#A8B1C3"
            }),
            borderRadius: 12,
            barThickness: 100
         },
      ],
   }

   const pieData: ChartData<"pie", number[] | undefined> = {
      labels: lastWeek?.map((dp) => dp.date),
      datasets: [
         {
            label: "Task completed",
            data: lastWeek?.map((dp) => dp.count),
            backgroundColor: colorCode.map((hex, i) => {
               const INACTIVE_COLOR = "#A8B1C3"
               const count = lastWeek?.[i]?.count ?? 0
               return count > 0 ? hex : INACTIVE_COLOR
            }),
            borderWidth: 0,
            spacing: 2,
            spacingMode: "parallel",
            hoverOffset: 10
         },
      ],
   }

   const CHART_CONFIG = [
      {
         icon: <ChartPieIcon className="h-5 w-5" />,
         title: "Total Work Done Last Week",
         subTitle: "Proportion of total task closed",
         badge: "Pie Chart",
         component: <PieChart data={pieData} />,
      },
      {
         icon: <ChartBarIcon className="h-5 w-5" />,
         title: "Total Days of Work Pending",
         subTitle: "Total task pending vs total days pending",
         badge: "Bar Chart",
         component: <BarChart data={barData} />,
      },
      {
         icon: <ChartLineIcon className="h-5 w-5" />,
         title: "Total tasks closed by teams",
         subTitle: "Total tasks closed by teams",
         badge: "Bar Chart",
         component: <LineChart data={lineData} />,
      },
      {
         icon: <ChartDonutIcon className="h-5 w-5" />,
         title: "Total tasks closed by projects",
         subTitle: "Total tasks closed by projects",
         badge: "Doughnut Chart",
         component: <DoughnutChart data={doughnutData} />,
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
                              <p className="text-xs text-gray-500 max-[400px]:text-[10px] dark:text-gray-400">
                                 {cfg.subTitle}
                              </p>
                           </div>
                        </div>
                        <Badge className="bg-blue-100 text-nowrap text-primary dark:bg-blue-900/40 dark:text-blue-500">
                           {cfg.badge}
                        </Badge>
                     </div>
                     {true ? (
                        cfg.component
                     ) : (
                        <div className="flex h-75 items-center justify-center text-xs text-gray-400">
                           No pipeline data available
                        </div>
                     )}
                  </div>
               )
            })}

            <div className="lg:col-span-2 group relative overflow-clip rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition-all duration-300 hover:shadow-md dark:border-gray-700/60 dark:bg-gray-800/80"
            >
               <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3.5 dark:border-gray-700/60">
                  <div className="flex items-center gap-2.5">
                     <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-primary dark:bg-blue-900/40 dark:text-blue-500">
                        <ChartBarIcon className="h-5 w-5" />
                     </div>
                     <div>
                        <h3 className="text-base font-bold text-gray-900 max-[400px]:text-sm dark:text-white">
                           Total tasks closed by users
                        </h3>
                        <p className="text-xs text-gray-500 max-[400px]:text-[10px] dark:text-gray-400">
                           Total tasks closed by user
                        </p>
                     </div>
                  </div>
                  <Badge className="bg-blue-100 text-nowrap text-primary dark:bg-blue-900/40 dark:text-blue-500">
                     Bar Chart
                  </Badge>
               </div>
               {true ? (
                  <BarChart data={barData2} />
               ) : (
                  <div className="flex h-75 items-center justify-center text-xs text-gray-400">
                     No pipeline data available
                  </div>
               )}
            </div>
         </div>
      </div>
   )
}
