import { useEffect, useState, useRef, useMemo } from "react";
import { QRCodeCanvas } from "qrcode.react";
import "./Students.css";

function Students() {
    const [students, setStudents] = useState([]);

    const [name, setName] = useState("");
    const [grade, setGrade] = useState("");
    const [section, setSection] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const [selectedClass, setSelectedClass] = useState(null);
    const [message, setMessage] = useState("");

    const [selectedQR, setSelectedQR] = useState(null);

    const [search, setSearch] = useState("");

    const fetchStudents = () => {
        fetch("/students")
            .then(res => res.json())
            .then(data => setStudents(data));
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    const addOrUpdateStudent = () => {
        const url = editingId
            ? `/students/${editingId}`
            : "/students";

        const method = editingId ? "PUT" : "POST";

        if (!name || !grade || !section) {
            setMessage("Please fill all fields");
            return;
        }

        fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, grade, section })
        })
            .then(res => {
                if (!res.ok) throw new Error("Failed");
                return res.json();
            })
            .then(() => {
                const isEdit = editingId !== null;

                setMessage(
                    isEdit
                        ? `${name} has been updated successfully!`
                        : `${name} has been added successfully!`
                );

                setTimeout(() => {
                    setMessage("");
                }, 3000);

                resetForm();
                fetchStudents();
                setShowModal(false);
            });
    };

    const deleteStudent = (id) => {
        fetch(`/students/${id}`, {
            method: "DELETE"
        })
            .then(res => {
                if (!res.ok) throw new Error("Delete failed");
                return res.json();
            })
            .then(() => fetchStudents())
            .catch(() => setMessage("Delete failed"));
    };

    const startEdit = (student) => {
        setEditingId(student.id);
        setName(student.name);
        setGrade(student.grade || "");
        setSection(student.section);
        setShowModal(true);
    };

    const resetForm = () => {
        setName("");
        setGrade("");
        setSection("");
        setEditingId(null);
    };

    const downloadQR = () => {
        const canvas = document.getElementById("qr-canvas");

        if (!canvas) {
            setMessage("QR not ready");
            return;
        }

        const url = canvas.toDataURL("image/png");

        const link = document.createElement("a");
        link.href = url;
        link.download = `student-${selectedQR.id}.png`;
        link.click();
    };

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(search.toLowerCase())
    );

    const grouped = useMemo(() => {
        const group = {};

        filteredStudents.forEach(student => {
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
    }, [filteredStudents]);

    const currentClass = selectedClass ? grouped[selectedClass] : null;

    return (
        <div>
            {message && (
                <div style={toastStyle}>
                    {message}
                </div>
            )}
            <h2>Students</h2>

            <div className="student-toolbar">
                <button
                    className="btn-3d"
                    onClick={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                >
                    Add Student
                </button>

                <input
                    className="search-3d"
                    placeholder="Search student..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <hr />

            {/* STUDENT LIST */}
            <div className="student-container glass-panel">

                {!currentClass  && (
                    <div className="student-grid">
                        {Object.values(grouped).map((group, index) => (
                            <div
                                key={index}
                                className="student-card glass-3d"
                                onClick={() => setSelectedClass(`${group.grade}-${group.section}`)}
                            >
                                <h3>Grade {group.grade}</h3>
                                <p>Section {group.section}</p>
                                <p>{group.students.length} students</p>
                            </div>
                        ))}
                    </div>
                )}

                {currentClass  && (
                    <div className="class-view">
                        <button
                            className="btn-3d"
                            onClick={() => setSelectedClass(null)}
                        >
                            ⬅ Back
                        </button>

                        <h2>
                            Grade {currentClass.grade} - Section {currentClass.section}
                        </h2>

                        <ul>
                            {currentClass.students.map(student => (
                                <li key={student.id} className="student-row">
                                    <span className="student-name">{student.name}</span>

                                    <div className="student-actions">
                                        <button className="btn-3d" onClick={() => startEdit(student)}>
                                            Edit
                                        </button>
                                        <button className="btn-3d" onClick={() => setSelectedQR(student)}>
                                            QR
                                        </button>
                                        <button className="btn-3d" onClick={() => deleteStudent(student.id)}>
                                            Delete
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

            </div>


            {/* MODAL */}
            {showModal && (
                <div className="overlay">
                    <div className="modal">
                        <h3>{editingId ? "Edit Student" : "Add Student"}</h3>

                        <input
                            placeholder="Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />

                        <input
                            placeholder="Grade"
                            value={grade}
                            onChange={e => setGrade(e.target.value)}
                        />

                        <input
                            placeholder="Section"
                            value={section}
                            onChange={e => setSection(e.target.value)}
                        />

                        <button className="btn-3d" onClick={addOrUpdateStudent}>
                            {editingId ? "Update" : "Save"}
                        </button>

                        <button
                            className="btn-3d"
                            onClick={() => {
                                resetForm();
                                setShowModal(false);
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {selectedQR && (
                <div className="overlay">
                    <div className="modal glass-3d">
                        <h3>{selectedQR.name}'s QR Code</h3>

                        <QRCodeCanvas
                            id="qr-canvas"
                            size={200}
                            value={JSON.stringify({
                                id: selectedQR.id,
                                name: selectedQR.name
                            })} />

                        <br /><br />

                        <button className="btn-3d" onClick={() => setSelectedQR(null)}>
                            Close
                        </button>
                        <button className="btn-3d" onClick={() => downloadQR(selectedQR.id)}>
                            Download QR
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}



const toastStyle = {
    position: "fixed",
    top: "20px",
    left: "50%",
    transform: "translateX(-50%)",
    background: "#28a745",
    color: "#fff",
    padding: "12px 20px",
    borderRadius: "8px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
    zIndex: 1000,
    textAlign: "center"
};
export default Students;