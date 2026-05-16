import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect, useState, useMemo } from "react";
import "./Attendance.css";

function Attendance() {
    const [scanning, setScanning] = useState(false);
    const [message, setMessage] = useState("");

    const [records, setRecords] = useState([]);

    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedClass, setSelectedClass] = useState(null);

    useEffect(() => {
        if (!scanning) return;

        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 5, qrbox: 250 },
            false
        );

        scanner.render(onScanSuccess, onScanError);

        function onScanSuccess(decodedText) {
            try {
                const data = JSON.parse(decodedText);

                fetch("/attendance", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        student_id: data.id
                    })
                })
                    .then(res => {
                        if (!res.ok) throw new Error("Already scanned");
                        return res.json();
                    })

                    .then(() => {
                        setMessage(`${data.name} marked present`);
                        fetchAttendance();

                        scanner.clear();
                        setScanning(false);
                    })
                    .catch(() => {
                        setMessage(`${data.name} already scanned today`);

                        scanner.clear();
                        setScanning(false);
                    });
            } catch {
                alert("Invalid QR");
            }
        }

        function onScanError(err) { }

        return () => {
            scanner.clear();
            setScanning(false);
        };
    }, [scanning]);

    useEffect(() => {
        fetchAttendance();
    }, []);

    const fetchAttendance = () => {
        fetch("/attendance")
            .then(res => res.json())
            .then(data => setRecords(data));
    };

    const grouped = useMemo(() => {
        const group = {};

        records.forEach(item => {
            const date = new Date(item.date).toLocaleDateString();
            const classKey = `Grade ${item.grade} - ${item.section}`;

            if (!group[date]) group[date] = {};
            if (!group[date][classKey]) group[date][classKey] = [];

            group[date][classKey].push(item);
        });

        return group;
    }, [records]);

    return (
        <div>
            {message && (
                <div className="overlay">
                    <div className="modal glass-3d">
                        <h3>{message}</h3>

                        <button className="btn-3d" onClick={() => setMessage("")}>
                            OK
                        </button>
                    </div>
                </div>
            )}

            <h2>Attendance</h2>

            {/* BUTTON */}
            {!scanning && (
                <button className="btn-3d" onClick={() => setScanning(true)}>
                    Scan Attendance
                </button>
            )}

            {/* SCANNER */}
            {scanning && (
                <div className="glass-panel scanner-box">
                    <button className="btn-3d" onClick={() => setScanning(false)}>
                        Stop Scan
                    </button>

                    <div id="reader" style={{ width: "300px" }}></div>
                </div>
            )}

            <hr />

            <h3>Attendance Records</h3>

            {!selectedDate && (
                <div className="student-grid">
                    {Object.keys(grouped).map(date => (
                        <div
                            key={date}
                            className="student-card glass-3d"
                            onClick={() => setSelectedDate(date)}
                        >
                            <h3>{date}</h3>
                        </div>
                    ))}
                </div>
            )}

            {selectedDate && !selectedClass && (
                <div>
                    <button className="btn-3d" onClick={() => setSelectedDate(null)}>⬅ Back</button>

                    <h3>{selectedDate}</h3>

                    <div className="student-grid">
                        {Object.entries(grouped[selectedDate]).map(([className, students]) => (
                            <div
                                key={className}
                                className="student-card glass-3d"
                                onClick={() => setSelectedClass(className)}
                            >
                                <h4>{className}</h4>
                                <p>{students.length} students</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {selectedDate && selectedClass && (
                <div>
                    <button onClick={() => setSelectedClass(null)}>⬅ Back</button>

                    <h3>{selectedDate}</h3>
                    <h4>{selectedClass}</h4>

                    <ul>
                        {grouped[selectedDate][selectedClass].map(student => (
                            <li key={student.id} className="student-row">
                                <span className="student-name">{student.name}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default Attendance;