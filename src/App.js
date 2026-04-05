import React from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Analyze from "./pages/analyze";

function Home() {
    const navigate = useNavigate();
    return (
        <div style={{
            minHeight: "100vh",
            background: "#020817",
            color: "#e2e8f0",
            fontFamily: "'DM Mono','Fira Code',monospace",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 40,
            textAlign: "center",
        }}>
            {/* Background dots */}
            <div style={{
                position: "fixed", inset: 0, zIndex: 0,
                backgroundImage: "radial-gradient(circle, #1e293b 1px, transparent 1px)",
                backgroundSize: "40px 40px", opacity: 0.4, pointerEvents: "none",
            }} />

            <div style={{ position: "relative", zIndex: 1, maxWidth: 600 }}>
                {/* Badge */}
                <div style={{
                    display: "inline-flex", alignItems: "center", gap: 8,
                    background: "#6366f111", border: "1px solid #6366f133",
                    borderRadius: 99, padding: "6px 16px", marginBottom: 32,
                    fontSize: 11, color: "#6366f1", letterSpacing: 2, textTransform: "uppercase",
                }}>
                    ✦ NLP + Machine Learning
                </div>

                {/* Title */}
                <h1 style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.1, margin: "0 0 20px", letterSpacing: -2 }}>
                    Fake<span style={{ color: "#6366f1" }}>News</span>X
                </h1>

                <p style={{ fontSize: 16, color: "#64748b", lineHeight: 1.7, margin: "0 0 12px" }}>
                    Detect misinformation using 18 linguistic features — not just keywords.
                </p>
                <p style={{ fontSize: 13, color: "#334155", lineHeight: 1.7, margin: "0 0 40px" }}>
                    Trained on 44,898 labeled articles • 95.17% accuracy • Explainable predictions
                </p>

                {/* Stats */}
                <div style={{ display: "flex", gap: 24, justifyContent: "center", marginBottom: 48, flexWrap: "wrap" }}>
                    {[
                        { label: "Articles Trained", value: "44,898" },
                        { label: "Accuracy",          value: "95.17%" },
                        { label: "NLP Features",      value: "18" },
                    ].map(s => (
                        <div key={s.label} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 12, padding: "16px 24px", minWidth: 120 }}>
                            <div style={{ fontSize: 24, fontWeight: 800, color: "#6366f1" }}>{s.value}</div>
                            <div style={{ fontSize: 11, color: "#475569", marginTop: 4, letterSpacing: 1, textTransform: "uppercase" }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                <button
                    onClick={() => navigate("/analyze")}
                    style={{
                        padding: "14px 40px", borderRadius: 10,
                        background: "#6366f1", color: "#fff",
                        border: "none", cursor: "pointer",
                        fontSize: 14, fontWeight: 700, letterSpacing: 0.5,
                        fontFamily: "inherit",
                        boxShadow: "0 0 40px #6366f144",
                        transition: "all 0.2s",
                    }}
                    onMouseEnter={e => e.target.style.background = "#4f46e5"}
                    onMouseLeave={e => e.target.style.background = "#6366f1"}
                >
                    ▶ Start Analysis
                </button>
            </div>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/analyze" element={<Analyze />} />
            </Routes>
        </BrowserRouter>
    );
}