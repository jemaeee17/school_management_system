import { useState } from "react";
import Students from "./Students";
import Attendance from "./Attendance";
import ReportCard from "./ReportCard";
import Schedule from "./Schedule";
import Files from "./Files";
import AccountSettings from "./AccountSettings";
import Home from "./Home";
import "./Dashboard.css";

function Dashboard({ onLogout, user, setUser }) {
    const [activeTab, setActiveTab] = useState("home");

    const renderContent = () => {
        switch (activeTab) {
            case "home":
                return <Home user={user} />;
            case "students":
                return <Students />;
            case "attendance":
                return <Attendance />;
            case "report":
                return <ReportCard />;
            case "schedule":
                return <Schedule />;
            case "files":
                return <Files />;
            case "account_settings":
                return <AccountSettings user={user} setUser={setUser} />;
            default:
                return <Home />;
        }
    };

    return (
        <div className="dashboard">

            <div className="sidebar glass">
                <h3 className="menu-title">School Management System</h3>


                <div className="menu">
                    <button
                        className={activeTab === "home" ? "active" : ""}
                        onClick={() => setActiveTab("home")}
                    >
                        Home
                    </button>
                    <button
                        className={activeTab === "students" ? "active" : ""}
                        onClick={() => setActiveTab("students")}
                    >
                        Students
                    </button>
                    <button
                        className={activeTab === "attendance" ? "active" : ""}
                        onClick={() => setActiveTab("attendance")}
                    >
                        Attendance
                    </button>
                    <button
                        className={activeTab === "report" ? "active" : ""}
                        onClick={() => setActiveTab("report")}
                    >
                        Report Cards
                    </button>
                    <button
                        className={activeTab === "schedule" ? "active" : ""}
                        onClick={() => setActiveTab("schedule")}
                    >
                        Schedule
                    </button>
                    <button
                        className={activeTab === "files" ? "active" : ""}
                        onClick={() => setActiveTab("files")}
                    >
                        Files
                    </button>
                    <button
                        className={activeTab === "account_settings" ? "active" : ""}
                        onClick={() => setActiveTab("account_settings")}
                    >
                        Account Settings
                    </button>
                </div>

                <button
                    className="logout-btn"
                    onClick={onLogout}
                >
                    Logout
                </button>
            </div>

            <div className="main-content">
                {renderContent()}
            </div>

        </div>
    );
}

export default Dashboard;