import BarChart from "@/components/charts/BarChart"
import PieChart from "@/components/charts/PieChart"
import { Badge } from "@/components/ui/badge"
import { useGetLastWeekReport, usePendingTasksReport } from "@/hooks/useReports"
import { ChartBarIcon, ChartPieIcon } from "@phosphor-icons/react"
import {
   Chart as ChartJS,
   CategoryScale,
   LinearScale,
   BarElement,
   Title,
   Tooltip,
   Legend,
   ArcElement,
} from "chart.js"

ChartJS.register(
   CategoryScale,
   LinearScale,
   BarElement,
   Title,
   Tooltip,
   Legend,
   ArcElement
)

export default function Reports() {
   const { data: lastWeek } = useGetLastWeekReport()
   const { data: pendingReport } = usePendingTasksReport()

   const barData = {
      labels: ["Task Pending Count", "Total Days Pending"],
      datasets: [
         {
            label: "",
            data: [
               pendingReport?.pendingTasksCount,
               pendingReport?.totalDaysPending,
            ],
            backgroundColor: ["#1651F3", "#FFB619"],
            borderRadius: 12,
         },
      ],
   }

   const colorCode = [
      "#3567F2",
      "#1651F1",
      "#071DE6",
      "#0416B6",
      "#002485",
      "#000B71",
      "#04184E",
      "#FFB619",
   ]

   const pieData = {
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
         </div>
      </div>
   )
}
