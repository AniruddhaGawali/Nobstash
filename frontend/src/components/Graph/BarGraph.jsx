import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
} from "chart.js";
import { DateTime } from "luxon";

// Register the necessary components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  TimeScale,
);

const BarGraph = ({ data, startDate, endDate, timezone }) => {
  const [chartData, setChartData] = useState({});
  const [loading, setLoading] = useState(true);

  const processChartData = () => {
    try {
      const views = data;

      if (!views) {
        //console.error("No views data found");
        return;
      }

      const filteredViews = views.filter((item) => {
        const viewedAt = DateTime.fromISO(item.viewedAt);
        const isAfterStartDate = startDate
          ? viewedAt >= DateTime.fromISO(startDate)
          : true;
        const isBeforeEndDate = endDate
          ? viewedAt <= DateTime.fromISO(endDate).endOf("day")
          : true;
        return isAfterStartDate && isBeforeEndDate;
      });

      if (filteredViews.length === 0) {
        setChartData(null);
        setLoading(false);
        return;
      }

      const visitCounts = filteredViews.reduce((acc, item) => {
        const timestamp = DateTime.fromISO(item.viewedAt)
          .setZone(timezone)
          .toFormat("yyyy-MM-dd'T'HH");
        acc[timestamp] = (acc[timestamp] || 0) + 1;
        return acc;
      }, {});

      const sortedTimestamps = Object.keys(visitCounts).sort();

      const labels = sortedTimestamps.map((timestamp) => {
        const startTime = DateTime.fromISO(timestamp).setZone(timezone);
        const endTime = startTime.plus({ hours: 1 });
        return `${startTime.toFormat("HH:mm")} - ${endTime.toFormat("HH:mm")}`;
      });

      const counts = sortedTimestamps.map(
        (timestamp) => visitCounts[timestamp],
      );
      const maxCount = Math.max(...counts);
      const stepSize = Math.ceil(maxCount / 10);
      const isSmallScreen = window.innerWidth < 768;
      const xTicksOptions = isSmallScreen
        ? {
            maxRotation: 90,
            minRotation: 45,
            font: {
              size: 10,
            },
          }
        : {
            maxRotation: 45,
            minRotation: 45,
            font: {
              size: 12,
            },
          };

      setChartData({
        labels: labels,
        datasets: [
          {
            label: "Number of Visits",
            data: counts,
            backgroundColor: "rgba(75, 192, 192, 0.6)",
            borderColor: "rgba(75, 192, 192, 1)",
            borderWidth: 1,
          },
        ],
        options: {
          responsive: true,
          scales: {
            x: {
              type: "category",
              title: {
                display: true,
                text: "Time (IST)",
              },
              ticks: xTicksOptions,
            },
            y: {
              title: {
                display: true,
                text: "Number of Visits",
              },
              ticks: {
                stepSize: stepSize,
                callback: (value) => (Number.isInteger(value) ? value : ""),
              },
              beginAtZero: true,
            },
          },
          plugins: {
            tooltip: {
              callbacks: {
                label: (context) => {
                  const timestamp = sortedTimestamps[context.dataIndex];
                  const startTime =
                    DateTime.fromISO(timestamp).setZone(timezone);
                  const endTime = startTime.plus({ hours: 1 });
                  return `${startTime.toFormat("dd-MM-yyyy")} ${startTime.toFormat("HH:mm")}-${endTime.toFormat("HH:mm")} ${context.raw} visits`;
                },
              },
            },
          },
        },
      });
    } catch (error) {
      console.error("Error processing chart data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    processChartData();
  }, [data, startDate, endDate]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      {chartData && chartData.labels && chartData.labels.length > 0 ? (
        <Bar data={chartData} options={chartData.options} />
      ) : (
        <div>No data available for the selected date range.</div>
      )}
    </>
  );
};

export default BarGraph;
