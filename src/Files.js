import { useState, useEffect } from "react";
import "./Files.css";

function Files() {
    const [files, setFiles] = useState([]);
    const [file, setFile] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [activeMenu, setActiveMenu] = useState(null);

    useEffect(() => {
        fetchFiles();
    }, []);

    const fetchFiles = () => {
        fetch("/files")
            .then(res => res.json())
            .then(data => setFiles(data));
    };

    const uploadFile = () => {
        if (!file) {
            alert("Select a file");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        fetch("/files", {
            method: "POST",
            body: formData
        }).then(() => {
            setShowModal(false);
            setFile(null);
            fetchFiles();
        });
    };

    const deleteFile = (id) => {
        if (!window.confirm("Delete this file?")) return;

        fetch(`/files/${id}`, {
            method: "DELETE"
        }).then(() => {
            fetchFiles();
            setActiveMenu(null);
        });
    };

    return (
        <div>
            <h2>Files</h2>

            <div className="student-toolbar">
                <button
                    className="btn-3d"
                    onClick={() => setShowModal(true)}
                >
                    Upload File
                </button>
            </div>

            {/* MODAL */}
            {showModal && (
                <div className="overlay">
                    <div className="modal glass-3d">
                        <h3>Upload File</h3>

                        <input
                            type="file"
                            onChange={e => setFile(e.target.files[0])}
                        />

                        <div className="modal-actions">
                            <button
                                className="btn-3d"
                                onClick={uploadFile}
                            >
                                Upload
                            </button>

                            <button
                                className="btn-3d cancel-btn"
                                onClick={() => setShowModal(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* FILE GRID */}
            {/* FILE GRID */}
            <div className="student-grid">
                {files.map(f => (
                    <div
                        key={f.id}
                        className="student-card glass-3d file-card"
                    >

                        {/* TOP RIGHT MENU */}
                        <div className="file-menu-container">

                            <button
                                className="file-menu-btn"
                                onClick={() =>
                                    setActiveMenu(
                                        activeMenu === f.id ? null : f.id
                                    )
                                }
                            >
                                ⋮
                            </button>

                            {activeMenu === f.id && (
                                <div className="file-dropdown">
                                    <button
                                        className="delete-option"
                                        onClick={() => deleteFile(f.id)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="file-icon">
                            📄
                        </div>

                        <h3 className="file-name">
                            {f.name}
                        </h3>

                        <a
                            href={`/uploads/${f.file}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-3d file-btn"
                        >
                            Open File
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Files;