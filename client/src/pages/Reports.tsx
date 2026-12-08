import { useTheme } from "@/components/theme-provider"
import { Badge } from "@/components/ui/badge"
import { useGetLastWeekReport } from "@/hooks/useReports"
import { ChartPieIcon } from "@phosphor-icons/react"
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    type ChartOptions,
} from "chart.js"
import { useRef } from "react"
import { Pie } from "react-chartjs-2"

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
    const chartRef = useRef(null)
    const dpr = Math.max(window.devicePixelRatio || 1, 2)
    const { theme } = useTheme()
    const { data: lastWeek } = useGetLastWeekReport()
    const data = {
        labels: lastWeek?.map((dp) => dp.date),
        datasets: [
            {
                label: "Task completed",
                data: lastWeek?.map((dp) => dp.count),
                backgroundColor: [
                    "#1651F3",
                    "#2B61F4",
                    "#0B41D5",
                    "#FFB619",
                    "#0A3BC2",
                    "#04184E",
                    "#051E61",
                ],
                borderColor: theme === "dark" ? "#1e2939" : "#ffffff",
            },
        ],
    }

    const defaultOptions: ChartOptions<"pie"> = {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: dpr,
        animation: {
            animateScale: true,
            animateRotate: true,
            duration: 1000,
            easing: "easeInOutQuart",
        },
        layout: {
            padding: {
                top: 10,
                right: 20,
                bottom: 10,
                left: 10,
            },
        },
        plugins: {
            legend: {
                display: true,
                position: "bottom",
                labels: {
                    usePointStyle: true,
                    padding: 18,
                    color: theme === "dark" ? "#a3a3a3" : "#0B0909",
                    font: {
                        size: 14,
                        weight: 400,
                    },
                },
            },
            tooltip: {
                backgroundColor: "rgba(17, 24, 39, 0.9)",
                titleFont: { size: 13, weight: "bold" },
                bodyFont: { size: 12 },
                padding: 12,
                cornerRadius: 8,
                boxPadding: 6,
            },
        },
    }
    return (
        <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="group relative overflow-clip rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition-all duration-300 hover:shadow-md dark:border-gray-700/60 dark:bg-gray-800/80">
                    <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3.5 dark:border-gray-700/60">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-primary dark:bg-blue-900/40 dark:text-blue-500">
                                <ChartPieIcon className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="max-[400px]:text-sm text-base font-bold text-gray-900 dark:text-white">
                                    Total Work Done Last Week
                                </h3>
                                <p className="max-[400px]:text-[10px] text-xs text-gray-500 dark:text-gray-400">
                                    Proportion of total task closed
                                </p>
                            </div>
                        </div>
                        <Badge className="text-nowrap bg-blue-100 text-primary dark:bg-blue-900/40 dark:text-blue-500">
                            Pie Chart
                        </Badge>
                    </div>
                    {true ? (
                        <div
                            className="relative w-full"
                            style={{
                                height: "300px",
                                minHeight: "300px",
                            }}
                        >
                            <Pie
                                ref={chartRef}
                                key="pie_chart"
                                data={data}
                                options={defaultOptions}
                            />
                        </div>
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
