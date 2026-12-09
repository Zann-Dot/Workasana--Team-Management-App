import React, { useRef } from 'react'
import { useTheme } from '../theme-provider'
import type { ChartOptions } from 'chart.js'
import { Bar } from 'react-chartjs-2'

interface Data {
    labels: string[];
    datasets: {
        label: string;
        data: (number | undefined)[];
        backgroundColor: string[];
    }[];
}

interface PieChartProps {
    data: Data
}

export default function BarChart({ data }: PieChartProps) {
    const chartRef = useRef(null)
    const { theme } = useTheme()
    const dpr = Math.max(window.devicePixelRatio || 1, 2)
    const colorMode = theme !== "dark" ? "#1e2939" : "#ffffff"

    const defaultOptions: ChartOptions<"bar"> = {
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
                data={data}
                options={defaultOptions}
            />
        </div>
    )
}
