import { useState, useEffect, useMemo } from "react";
import "./Schedule.css";

function Schedule() {
    const [schedules, setSchedules] = useState([]);
    const [grade, setGrade] = useState("");
    const [section, setSection] = useState("");
    const [image, setImage] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const [selectedImage, setSelectedImage] = useState(null);
    const [activeMenu, setActiveMenu] = useState(null);

    useEffect(() => {
        fetch("/schedules")
            .then(res => res.json())
            .then(data => setSchedules(data));
    }, []);

    const addSchedule = () => {
        if (!grade || !section || !image) {
            alert("Fill all fields");
            return;
        }

        const formData = new FormData();
        formData.append("grade", grade);
        formData.append("section", section);
        formData.append("image", image);

        fetch("/schedules", {
            method: "POST",
            body: formData
        }).then(() => {
            setShowModal(false);
            setGrade("");
            setSection("");
            setImage(null);

            fetch("/schedules")
                .then(res => res.json())
                .then(data => setSchedules(data));
        });
    };

    const deleteSchedule = (id) => {
        if (!window.confirm("Delete this schedule?")) return;

        fetch(`/schedules/${id}`, {
            method: "DELETE"
        }).then(() => {
            fetch("/schedules")
                .then(res => res.json())
                .then(data => setSchedules(data));

            setActiveMenu(null);
        });
    };

    const grouped = {};

    schedules.forEach(s => {
        const key = `${s.grade}-${s.section}`;

        if (!grouped[key]) {
            grouped[key] = {
                grade: s.grade,
                section: s.section,
                schedules: []
            };
        }

        grouped[key].schedules.push(s);
    });

    return (
        <div>
            <h2>Class Schedules</h2>
            <div className="student-toolbar">
                <button className="btn-3d" onClick={() => setShowModal(true)}>
                    Add Schedule
                </button>
            </div>

            {showModal && (
                <div className="overlay">
                    <div className="modal glass-3d">
                        <h3>Add Schedule</h3>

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

                        <input
                            type="file"
                            onChange={e => setImage(e.target.files[0])}
                        />

                        <button className="btn-3d" onClick={addSchedule}>
                            Save
                        </button>

                        <button className="btn-3d" onClick={() => setShowModal(false)}>
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {selectedImage && (
                <div
                    className="overlay"
                    onClick={() => setSelectedImage(null)}
                >
                    <div
                        className="preview-container"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="close-preview"
                            onClick={() => setSelectedImage(null)}
                        >
                            ✕
                        </button>

                        <img
                            src={`/uploads/${selectedImage}`}
                            alt="preview"
                            className="fullscreen-image"
                        />
                    </div>
                </div>
            )}

            <div className="student-grid">
                {Object.values(grouped).map((group, index) => (
                    <div key={index} className="student-card glass-3d">
                        <h3>Grade {group.grade}</h3>
                        <p>Section {group.section}</p>

                        <div className="schedule-card-menu">

                            <button
                                className="schedule-menu-btn"
                                onClick={() =>
                                    setActiveMenu(
                                        activeMenu === index
                                            ? null
                                            : index
                                    )
                                }
                            >
                                ⋮
                            </button>

                            {activeMenu === index && (
                                <div className="schedule-dropdown">

                                    {group.schedules.map(s => (
                                        <button
                                            key={s.id}
                                            className="schedule-delete-btn"
                                            onClick={() => deleteSchedule(s.id)}
                                        >
                                            Delete Schedule #{s.id}
                                        </button>
                                    ))}

                                </div>
                            )}
                        </div>

                        <div className="schedule-images">
                            {group.schedules.map(s => (
                                <img
                                    key={s.id}
                                    src={`/uploads/${s.image}`}
                                    alt="schedule"
                                    onClick={() => setSelectedImage(s.image)}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Schedule;