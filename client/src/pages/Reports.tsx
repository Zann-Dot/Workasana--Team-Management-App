import { useTheme } from "@/components/theme-provider"
import { Badge } from "@/components/ui/badge"
import { useGetLastWeekReport, usePendingTasksReport } from "@/hooks/useReports"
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
import { Bar, Pie } from "react-chartjs-2"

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
    const { data: pendingReport } = usePendingTasksReport()
    const colorMode = theme !== "dark" ? "#1e2939" : "#ffffff"

    const barData = {
        labels: ["Task Pending Count", "Total Days Pending"],
        datasets: [
            {
                label: "",
                data: [pendingReport?.pendingTasksCount, pendingReport?.totalDaysPending],
                backgroundColor: [
                    "#1651F3",
                    "#FFB619",
                ],
                borderColor: theme === "dark" ? "#1e2939" : "#ffffff",
            },
        ],
    }

    const pieData = {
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

    const defaultOptionsPie: ChartOptions<"pie"> = {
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
                display: false,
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

    const defaultOptionsBar: ChartOptions<"bar"> = {
        responsive: true,
        maintainAspectRatio: false,
        devicePixelRatio: dpr,
        indexAxis: "x",
        animation: {
            duration: 1000,
            easing: "easeOutQuart",
        },
        plugins: {
            legend: {
                display: false,
                position: "bottom",
                labels: {
                    usePointStyle: true,
                    padding: 16,
                    color: colorMode,
                    font: {
                        size: 14,
                        weight: 500,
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
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    font: {
                        size: 12,
                    },
                    color: colorMode
                },
            },
            y: {
                grid: {
                    color: "rgba(156, 163, 175, 0.20)",
                },
                ticks: {
                    color: colorMode,
                    font: {
                        size: 12,
                    },
                    stepSize: 1,
                },
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Task',
                    font: {
                        size: 14
                    },
                    color: colorMode,
                },
            },

        },
    };
    return (
        <div className="flex min-h-[calc(100vh-4rem-81px)] flex-1 flex-col overflow-auto">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 p-4">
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
                                data={pieData}
                                options={defaultOptionsPie}
                            />
                        </div>
                    ) : (
                        <div className="flex h-75 items-center justify-center text-xs text-gray-400">
                            No pipeline data available
                        </div>
                    )}
                </div>

                <div className="group relative overflow-clip rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition-all duration-300 hover:shadow-md dark:border-gray-700/60 dark:bg-gray-800/80">
                    <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3.5 dark:border-gray-700/60">
                        <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-100 text-primary dark:bg-blue-900/40 dark:text-blue-500">
                                <ChartPieIcon className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="max-[400px]:text-sm text-base font-bold text-gray-900 dark:text-white">
                                    Total Days of Work Pending
                                </h3>
                                <p className="max-[400px]:text-[10px] text-xs text-gray-500 dark:text-gray-400">
                                    Proportion of total task pending vs total days pending
                                </p>
                            </div>
                        </div>
                        <Badge className="text-nowrap bg-blue-100 text-primary dark:bg-blue-900/40 dark:text-blue-500">
                            Bar Chart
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
                            <Bar
                                ref={chartRef}
                                key="bar_chart"
                                data={barData}
                                options={defaultOptionsBar}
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
