import { useEffect, useState } from "react";
import MetricCard from "../components/MetricCard";
import ChartCard from "../components/ChartCard";
import axios from "axios";
import {Legend} from "recharts";
import Copilot from "../components/Copilot";
import {
  AlertTriangle,
  Activity,
  ShieldAlert,
  CheckCircle
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis
} from "recharts";

const API = "http://127.0.0.1:8001";

export default function Dashboard() {

  const [summary, setSummary] = useState<any>(null);
  const [severity, setSeverity] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {

    loadData();

  }, []);

async function loadData() {

  try {

    console.log("Loading...");

    const summaryRes =
      await axios.get(`${API}/analytics/summary`);

    console.log("SUMMARY", summaryRes.data);

    const severityRes =
      await axios.get(`${API}/analytics/severity`);

    console.log("SEVERITY", severityRes.data);

    const categoryRes =
      await axios.get(`${API}/analytics/categories`);

    console.log("CATEGORY", categoryRes.data);

    const recentRes =
      await axios.get(`${API}/events`);

    console.log("RECENT", recentRes.data);

    setSummary(summaryRes.data);
    setSeverity(severityRes.data);
    setCategories(categoryRes.data);
    setRecent(recentRes.data);

  } catch (error) {

    console.error(error);

  }
}
const highCount = severity.reduce(
  (sum: number, item: any) => {

    const level =
      item.severity.toLowerCase();

    if (
      level.includes("high") ||
      level.includes("critical") ||
      level.includes("p1")
    ) {
      return sum + item.count;
    }

    return sum;
  },
  0
);

const mediumCount = severity.reduce(
  (sum:number, item:any) => {

    const level =
      item.severity.toLowerCase();

    if (
      level.includes("major") ||
      level.includes("p2")
    ) {
      return sum + item.count;
    }

    return sum;
  },
  0
);

const lowCount = severity.reduce(
  (sum:number, item:any) => {

    const level =
      item.severity.toLowerCase();

    if (
      level.includes("low") ||
      level.includes("minor")
    ) {
      return sum + item.count;
    }

    return sum;
  },
  0
);

const COLORS = [
  "#ef4444",
  "#f59e0b",
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6"
];

  return (
    
      <div className="min-h-screen bg-slate-950 text-white p-8">

      <h1 className="text-4xl font-bold">
        OpsPilot
      </h1>

      <p className="text-slate-400 mt-2">
        Enterprise AI Operations Copilot
      </p>

      <div className="grid grid-cols-4 gap-4 mt-8">

        <MetricCard
          title="Total Incidents"
          value={summary?.total_incidents ?? 0}
          // icon={<Activity />}
          icon={<Activity color="blue" />}
        />

<MetricCard
  title="HIGH"
  value={highCount}
  // icon={<ShieldAlert />}
  icon={<ShieldAlert color="red" />}
/>

<MetricCard
  title="MEDIUM"
  value={mediumCount}
  // icon={<AlertTriangle />}
  icon={<AlertTriangle color="yellow" />}
/>

<MetricCard
  title="LOW"
  value={lowCount}
  // icon={<CheckCircle />}
  icon={<CheckCircle color="green" />}
/>

      </div>

      <div className="grid grid-cols-2 gap-6 mt-8">

        <ChartCard title="Severity Distribution">

          <ResponsiveContainer
            width="100%"
            height={300}
          >
            <PieChart>

              <Pie
  data={severity.map((item:any) => ({
    name: item.severity,
    value: item.count
  }))}
  dataKey="value"
>
  {severity.map((_:any, index:number) => (
    <Cell
      key={index}
      fill={
        COLORS[index % COLORS.length]
      }
    />
  ))}
</Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>

        </ChartCard>

        <ChartCard title="Incident Categories">

          <ResponsiveContainer
            width="100%"
            height={300}
          >
            <BarChart
             data={categories.map(
  (item:any) => ({
    category: item.category,
    count: item.count
  })
)}
            >
<XAxis
  dataKey="category"
  angle={-20}
  textAnchor="end"
  height={70}
  stroke="#94a3b8"
/>

<YAxis
  stroke="#94a3b8"
/>
              <Tooltip
  contentStyle={{
    backgroundColor: "#0f172a",
    border: "none",
    borderRadius: "10px",
    color: "white"
  }}
/>
              <Bar dataKey="count"
  fill="#3b82f6"
/>
            </BarChart>
          </ResponsiveContainer>

        </ChartCard>

      </div>

      <div className="mt-8 bg-slate-900 rounded-xl p-6">

        <h2 className="text-xl font-semibold mb-4">
          Recent Incidents
        </h2>
<Copilot />
        <table className="w-full">

          <thead>

            <tr>

              <th className="text-left">
                Severity
              </th>

              <th className="text-left">
                Category
              </th>

              <th className="text-left">
                Reason
              </th>

            </tr>

          </thead>

          <tbody>

            {recent.map(
              (incident:any) => (

                <tr
                  key={incident.id}
                  className="border-t border-slate-700"
                >
<td>
  <span
    className={
      incident.severity.toLowerCase().includes("p1")
      || incident.severity.toLowerCase().includes("high")
      || incident.severity.toLowerCase().includes("critical")
        ? "text-red-400"
        : incident.severity.toLowerCase().includes("p2")
        ? "text-yellow-400"
        : "text-green-400"
    }
  >
    {incident.severity}
  </span>
</td>

                  <td>
                    {incident.category}
                  </td>

                  <td>
                    {incident.reason}
                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}