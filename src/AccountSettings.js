import { useEffect, useState } from "react";
import "./AccountSettings.css";

function AccountSettings({ user, setUser }) {
    const userId = user.id;

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [photo, setPhoto] = useState(null);
    const [preview, setPreview] = useState("");

    useEffect(() => {
        fetch(`/users/${userId}`)
            .then(res => res.json())
            .then(data => {
                setUsername(data.username);

                if (data.photo) {
                    setPreview(`/uploads/${data.photo}`);
                }
            });
    }, [userId]);

    const updateAccount = () => {
        const formData = new FormData();

        formData.append("username", username);
        formData.append("password", password);

        if (photo) {
            formData.append("photo", photo);
        }

        fetch(`/users/${userId}`, {
            method: "PUT",
            body: formData
        })
            .then(() => {
                return fetch(`/users/${userId}`);
            })
            .then(res => res.json())
            .then(updatedUser => {

                setUser(updatedUser);

                localStorage.setItem(
                    "user",
                    JSON.stringify(updatedUser)
                );

                if (updatedUser.photo) {
                    setPreview(`/uploads/${updatedUser.photo}?t=${Date.now()}`);
                }

                alert("Account updated!");
            });
    };

    return (
        <div className="settings-page">
            <div className="settings-container glass-3d">

                <h2>Account Settings</h2>

                <div className="profile-preview">
                    {preview ? (
                        <img
                            src={preview}
                            alt="profile"
                            className="profile-image"
                        />
                    ) : (
                        <div className="profile-placeholder">
                            👤
                        </div>
                    )}
                </div>

                <input
                    type="file"
                    onChange={e => {
                        setPhoto(e.target.files[0]);
                        setPreview(URL.createObjectURL(e.target.files[0]));
                    }}
                />

                <input
                    placeholder="Username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                />

                <input
                    type="password"
                    placeholder="New Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                />

                <button
                    className="btn-3d settings-btn"
                    onClick={updateAccount}
                >
                    Save Changes
                </button>

            </div>
        </div>
    );
}

export default AccountSettings;