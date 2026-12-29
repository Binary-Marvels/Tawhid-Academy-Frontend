import React from "react";
import dynamic from "next/dynamic";
import { Card } from "antd";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

interface GaugeChartProps {
  score: number;
}

function getColorByScore(score: number): string {
  if (score >= 80) return "#00E676";
  if (score >= 60) return "#9CCC65";
  if (score >= 40) return "#FFD54F";
  if (score >= 20) return "#FB8C00";
  return "#FF0000";
}

function GaugeChart({ score }: GaugeChartProps) {
  const series = [score];

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: "radialBar",
      sparkline: { enabled: true },
      animations: {
        enabled: true,
        easing: "easeinout",
        speed: 800,
      },
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        hollow: {
          size: "70%",
        },
        track: {
          background: "#E5E7EB",
          strokeWidth: "100%",
        },
        dataLabels: {
          name: { show: false },
          value: {
            show: true,
            fontSize: "22px",
            fontWeight: 600,
            color: "#111827",
            offsetY: 10,
            formatter: (val) => `${Math.round(val)} / 100`,
          },
        },
      },
    },
    fill: {
      type: "solid",
    },
    colors: [getColorByScore(score)],
    stroke: {
      lineCap: "round",
    },
  };

  return (
    <Card style={{ border: "none", boxShadow: "none", padding: 0 }}>
      <ReactApexChart
        options={options}
        series={series}
        type="radialBar"
        height={280}
      />
    </Card>
  );
}

export default GaugeChart;
