import React, { useRef } from 'react'
import { useTheme } from '../theme-provider'
import type { ChartData, ChartOptions } from 'chart.js'
import { Pie } from 'react-chartjs-2'


interface PieChartProps {
    data: ChartData<"pie", number[] | undefined>
}

export default function PieChart({ data }: PieChartProps) {
    const chartRef = useRef(null)
    const { theme } = useTheme()
    const dpr = Math.max(window.devicePixelRatio || 1, 2)
    const colorMode = theme !== "dark" ? "#1e2939" : "#ffffff"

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
                position: "right",
                labels: {
                    usePointStyle: true,
                    padding: 18,
                    color: theme === "dark" ? "#a3a3a3" : "#0B0909",
                    font: {
                        size: 12,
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
    )
}
