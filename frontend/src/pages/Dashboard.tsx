import { useEffect, useRef, useState } from "react";
import MetricCard from "../components/MetricCard";
import ChartCard from "../components/ChartCard";
import axios from "axios";
import { Legend } from "recharts";
import Copilot from "../components/Copilot";
import Toast from "../components/Toast";
import LiveFeed from "../components/LiveFeed";
import {
  AlertTriangle,
  Activity,
  ShieldAlert,
  CheckCircle,
  RefreshCcw // Step 5: Import Lucide refresh icon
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
  const [toast, setToast] = useState<any>(null);
  const [liveFeed, setLiveFeed] = useState<any[]>([]);
  
  // State Initialization
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false); // Step 6: Refresh indicator state

  const socketRef = useRef<WebSocket | null>(null);

  // Initial Data Load
  useEffect(() => {
    loadData();
  }, []);

  // WebSocket Event Stream Connection Setup
  useEffect(() => {
    const socket = new WebSocket("ws://127.0.0.1:8001/ws/live");
    socketRef.current = socket;

    socket.onopen = () => console.log("🟢 Connected");
    socket.onclose = () => console.log("🔴 Disconnected");
    socket.onerror = (err) => console.log(err);

    socket.onmessage = (event) => {
      const payload = JSON.parse(event.data);
      setToast(payload);
      setLiveFeed((prev) => [payload, ...prev].slice(0, 20));
      
      // Auto-trigger API reload on new WS stream dispatch
      loadData();

      setTimeout(() => {
        setToast(null);
      }, 5000);
    };

    return () => {
      socket.close();
    };
  }, []);

  // Step 4: Fallback Interval Polling Engine (Every 15 Seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      loadData();
    }, 15000);

    return () => clearInterval(timer);
  }, []);

  // Centralized Load Operation Engine
  async function loadData() {
    try {
      setRefreshing(true); // Step 6: Trigger loader active
      console.log("Loading...");
      
      const [summaryRes, severityRes, categoryRes, recentRes] = await Promise.all([
        axios.get(`${API}/analytics/summary`),
        axios.get(`${API}/analytics/severity`),
        axios.get(`${API}/analytics/categories`),
        axios.get(`${API}/events`)
      ]);

      setSummary(summaryRes.data);
      setSeverity(severityRes.data);
      setCategories(categoryRes.data);
      setRecent(recentRes.data);
      
      setLastUpdated(new Date()); // Update local timestamp tracker
    } catch (error) {
      console.error("Error reloading dashboard framework metrics:", error);
    } finally {
      setRefreshing(false); // Step 6: Close active sync loader
    }
  }

  // Pre-calculations for Incident Metrics
  const highCount = severity.reduce((sum: number, item: any) => {
    const level = item.severity.toLowerCase();
    if (level.includes("high") || level.includes("critical") || level.includes("p1")) {
      return sum + item.count;
    }
    return sum;
  }, 0);

  const mediumCount = severity.reduce((sum: number, item: any) => {
    const level = item.severity.toLowerCase();
    if (level.includes("major") || level.includes("p2")) {
      return sum + item.count;
    }
    return sum;
  }, 0);

  const lowCount = severity.reduce((sum: number, item: any) => {
    const level = item.severity.toLowerCase();
    if (level.includes("low") || level.includes("minor")) {
      return sum + item.count;
    }
    return sum;
  }, 0);

  const COLORS = ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6"];

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
      {toast && (
        <div className="fixed top-6 right-6 z-50">
          <Toast severity={toast.severity} category={toast.category} reason={toast.reason} />
        </div>
      )}

      {/* Header Container Layout */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-4xl font-bold">OpsPilot</h1>
          <p className="text-slate-400 mt-1">Enterprise AI Operations Copilot</p>
          {/* Dynamic Last Updated Tracker Text */}
          <p className="text-slate-500 text-sm mt-2 selection:bg-transparent">
            Last Updated:{" "}
            <span className="font-mono text-slate-400">
              {lastUpdated.toLocaleTimeString([], { hour12: true })}
            </span>
          </p>
        </div>

        {/* Step 5 & 6: Unified Action Refresh Control Interface */}
        <button
          onClick={loadData}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          <RefreshCcw size={16} className={refreshing ? "animate-spin text-blue-400" : ""} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Grid Metric Cards System */}
      <div className="grid grid-cols-4 gap-4 mt-8">
        <MetricCard title="Total Incidents" value={summary?.total_incidents ?? 0} icon={<Activity color="blue" />} />
        <MetricCard title="HIGH" value={highCount} icon={<ShieldAlert color="red" />} />
        <MetricCard title="MEDIUM" value={mediumCount} icon={<AlertTriangle color="yellow" />} />
        <MetricCard title="LOW" value={lowCount} icon={<CheckCircle color="green" />} />
      </div>

      {/* Graphical Analytical Chart Cards Container Grid */}
      <div className="grid grid-cols-2 gap-6 mt-8">
        <ChartCard title="Severity Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={severity.map((item: any) => ({
                  name: item.severity,
                  value: item.count
                }))}
                dataKey="value"
              >
                {severity.map((_: any, index: number) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Incident Categories">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={categories.map((item: any) => ({
                category: item.category,
                count: item.count
              }))}
            >
              <XAxis dataKey="category" angle={-20} textAnchor="end" height={70} stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "none",
                  borderRadius: "10px",
                  color: "white"
                }}
              />
              <Bar dataKey="count" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* AI Copilot Input Interface Integration */}
      <Copilot />

      {/* Logs Dashboard Data Layout */}
      <div className="mt-8 grid grid-cols-2 gap-6">
        {/* LEFT: Incident Registry Table */}
        <div className="bg-slate-900 rounded-xl p-6 border border-slate-800/60 shadow-md">
          <h2 className="text-xl font-semibold mb-4">Recent Incident Table</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800 pb-2">
                  <th className="py-2 pr-4 font-semibold">Severity</th>
                  <th className="py-2 pr-4 font-semibold">Category</th>
                  <th className="py-2 font-semibold">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {recent.map((incident: any) => (
                  <tr key={incident.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 pr-4 font-medium">
                      <span
                        className={
                          incident.severity.toLowerCase().includes("high") ||
                          incident.severity.toLowerCase().includes("critical") ||
                          incident.severity.toLowerCase().includes("p1")
                            ? "text-red-400"
                            : incident.severity.toLowerCase().includes("major") ||
                              incident.severity.toLowerCase().includes("p2")
                            ? "text-yellow-400"
                            : "text-green-400"
                        }
                      >
                        {incident.severity}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{incident.category}</td>
                    <td className="py-3 text-slate-400 max-w-xs truncate" title={incident.reason}>
                      {incident.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT: Live Incident Streaming Feed */}
        <LiveFeed incidents={liveFeed} />
      </div>
    </div>
  );
}