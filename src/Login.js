import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import "./Login.css";

function Login({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = () => {
        fetch("/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        })
            .then(res => {
                if (!res.ok) throw new Error("Invalid");
                return res.json();
            })
            .then(data => {
                onLogin(data.user);
            })
            .catch(() => {
                alert("Invalid login");
            });
    };

    return (
        <div className="login-page">
            <div className="glass-container">
                <h2>Login</h2>

                <input
                    placeholder="Username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                />

                <div className="password-wrapper">
                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                    />

                    <span
                        className="toggle-password"
                        onClick={() => setShowPassword(!showPassword)}
                    >
                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </span>
                </div>

                <button onClick={handleLogin}>Login</button>
            </div>
        </div>
    );
}

export default Login;