import { useEffect, useState } from "react";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from "recharts";
import "./Home.css";

function Home({ user }) {
    const [stats, setStats] = useState({
        students: 0,
        attendance: 0,
        reports: 0,
        schedules: 0,
        files: 0
    });

    useEffect(() => {
        Promise.all([
            fetch("/students").then(res => res.json()),
            fetch("/attendance").then(res => res.json()),
            fetch("/report-cards")
                .then(res => res.ok ? res.json() : []),
            fetch("/schedules").then(res => res.json()),
            fetch("/files").then(res => res.json())
        ])
            .then(([students, attendance, reports, schedules, files]) => {
                setStats({
                    students: students.length,
                    attendance: attendance.length,
                    reports: reports.length,
                    schedules: schedules.length,
                    files: files.length
                });
            })
            .catch(err => console.error("Dashboard fetch error:", err));
    }, []);

    const barData = [
        { name: "Students", value: stats.students },
        { name: "Attendance", value: stats.attendance },
        { name: "Reports", value: stats.reports },
        { name: "Schedules", value: stats.schedules },
        { name: "Files", value: stats.files }
    ];

    const pieData = [
        { name: "Students", value: stats.students },
        { name: "Files", value: stats.files },
        { name: "Reports", value: stats.reports }
    ];

    const COLORS = ["#4ade80", "#60a5fa", "#facc15", "#f87171"];

    return (
        <div className="home-container">

            {/* Top Bar */}
            <div className="topbar glass">
                <div>
                    <h2>
                        {user ? `Welcome back, ${user.username} 👋` : "Loading..."}
                    </h2>
                    <p>Here’s what’s happening today</p>
                </div>

                <img
                    src={
                        user?.photo
                            ? `/uploads/${user.photo}`
                            : "https://i.pravatar.cc/100"
                    }
                    alt="user"
                    className="avatar"
                />
            </div>

            {/* Cards */}
            <div className="cards">

                <div className="card glass">
                    <h3>Students</h3>
                    <p className="number">{stats.students}</p>
                </div>

                <div className="card glass">
                    <h3>Attendance</h3>
                    <p className="number">{stats.attendance}</p>
                </div>

                <div className="card glass">
                    <h3>Report Cards</h3>
                    <p className="number">{stats.reports}</p>
                </div>

                <div className="card glass">
                    <h3>Schedule</h3>
                    <p className="number">{stats.schedules}</p>
                </div>

                <div className="card glass">
                    <h3>Files</h3>
                    <p className="number">{stats.files}</p>
                </div>

            </div>

            <div className="charts">

                {/* BAR GRAPH */}
                <div className="chart-box glass">
                    <h3>System Overview</h3>

                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={barData}>
                            <XAxis dataKey="name" stroke="#fff" />
                            <YAxis stroke="#fff" />
                            <Tooltip
                                contentStyle={{
                                    background: "rgba(0,0,0,0.6)",
                                    border: "none",
                                    borderRadius: "10px",
                                    color: "#fff"
                                }}
                            />
                            <Bar dataKey="value" fill="rgba(16, 216, 16, 0.8)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* PIE CHART */}
                <div className="chart-box glass">
                    <h3>Distribution</h3>

                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={pieData}
                                dataKey="value"
                                nameKey="name"
                                outerRadius={100}
                                label
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>

            </div>
        </div>
    );
}

export default Home;