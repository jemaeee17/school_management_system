import { useState, useEffect, useMemo } from "react";
import "./ReportCard.css";

function ReportCard() {
    const [students, setStudents] = useState([]);
    const [selectedClass, setSelectedClass] = useState(null);
    const [selectedStudent, setSelectedStudent] = useState(null);

    const [subject, setSubject] = useState("");
    const [grade, setGrade] = useState("");
    const [grades, setGrades] = useState([]);

    const subjects = [
        "English",
        "Filipino",
        "Science",
        "Math",
        "Araling Panlipunan",
        "Music",
        "Arts",
        "Physical Education",
        "Health",
        "TLE",
        "ESP"
    ];

    useEffect(() => {
        fetch("/students")
            .then(res => res.json())
            .then(data => setStudents(data));
    }, []);

    useEffect(() => {
        if (!selectedStudent) return;

        fetch(`/report-cards/${selectedStudent.id}`)
            .then(res => res.json())
            .then(data => setGrades(data));
    }, [selectedStudent]);


    const grouped = useMemo(() => {
        const group = {};

        students.forEach(student => {
            const key = `${student.grade}-${student.section}`;

            if (!group[key]) {
                group[key] = {
                    grade: student.grade,
                    section: student.section,
                    students: []
                };
            }

            group[key].students.push(student);
        });

        return group;
    }, [students]);

    const addGrade = () => {
        fetch("/report-cards", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                student_id: selectedStudent.id,
                subject,
                grade
            })
        }).then(() => {
            setSubject("");
            setGrade("");
            fetch(`/report-cards/${selectedStudent.id}`)
                .then(res => res.json())
                .then(data => setGrades(data));
        });
    };

    return (
        <div>
            <h2>Report Cards</h2>

            {!selectedClass && (
                <div className="student-container glass-panel">
                    <div className="student-grid">
                        {Object.values(grouped).map((group, index) => (
                            <div
                                key={index}
                                className="student-card glass-3d"
                                onClick={() => setSelectedClass(group)}
                            >
                                <h3>Grade {group.grade}</h3>
                                <p>Section {group.section}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {selectedClass && !selectedStudent && (
                <div>
                    <button className="btn-3d" onClick={() => setSelectedClass(null)}>
                        ⬅ Back
                    </button>

                    <h3>Grade {selectedClass.grade} - Section {selectedClass.section}</h3>

                    <ul>
                        {selectedClass.students.map(student => (
                            <li key={student.id} className="student-row">
                                <span
                                    className="student-name clickable"
                                    onClick={() => setSelectedStudent(student)}
                                >
                                    {student.name}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {selectedStudent && (
                <div className="student-container glass-panel">

                    <button
                        className="btn-3d"
                        onClick={() => setSelectedStudent(null)}
                    >
                        ⬅ Back
                    </button>

                    <h3>{selectedStudent.name}</h3>

                    {/* INPUT AREA */}
                    <div className="grade-form">
                        <select
                            className="search-3d"
                            value={subject}
                            onChange={e => setSubject(e.target.value)}
                        >
                            <option value="">Select Subject</option>
                            {subjects.map((sub, index) => (
                                <option key={index} value={sub}>
                                    {sub}
                                </option>
                            ))}
                        </select>

                        <input
                            className="search-3d"
                            placeholder="Grade"
                            value={grade}
                            onChange={e => setGrade(e.target.value)}
                        />

                        <button className="btn-3d" onClick={addGrade}>
                            Add
                        </button>
                    </div>

                    {/* GRADE LIST */}
                    <ul className="grade-list">
                        {grades.map(g => (
                            <li key={g.id} className="student-row">
                                <span className="student-name">
                                    {g.subject}
                                </span>

                                <span className="grade-value">
                                    {g.grade}
                                </span>
                            </li>
                        ))}
                    </ul>

                </div>
            )}
        </div>
    );
}

export default ReportCard;