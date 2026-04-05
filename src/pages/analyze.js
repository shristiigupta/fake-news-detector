import React, { useState } from "react";
import { generateAISummary } from "../services/aiSummary";

// ─── FEATURE CONFIG ────────────────────────────────────────────────────────────
const FEATURE_CONFIG = {
    certainty_ratio:          { label: "Absolute Claims",      icon: "⚡", description: "Uses words like 'always', 'never', 'proven', 'fact'",               fakeSignal: true,  group: "language" },
    hedging_ratio:            { label: "Balanced Language",    icon: "⚖️", description: "Uses words like 'may', 'possibly', 'allegedly', 'suggests'",        fakeSignal: false, group: "language" },
    subjectivity:             { label: "Subjectivity",         icon: "🧠", description: "How opinion-based vs fact-based the writing is",                     fakeSignal: true,  group: "tone" },
    emotion_ratio:            { label: "Emotional Tone",       icon: "❤️", description: "Overall emotional charge of the language",                           fakeSignal: true,  group: "tone" },
    neg_emotion_ratio:        { label: "Negative Emotion",     icon: "😠", description: "Fear, anger, outrage language",                                      fakeSignal: true,  group: "tone" },
    pos_emotion_ratio:        { label: "Positive Emotion",     icon: "😊", description: "Joy, success, triumph language",                                     fakeSignal: false, group: "tone" },
    pronoun_ratio:            { label: "Us vs Them",           icon: "👥", description: "Heavy use of we/they/you — signals group targeting",                 fakeSignal: true,  group: "manipulation" },
    sensational_ratio_body:   { label: "Sensationalism",       icon: "🔥", description: "Words like 'shocking', 'exposed', 'secret', 'conspiracy'",          fakeSignal: true,  group: "manipulation" },
    sensational_ratio_title:  { label: "Clickbait Headline",   icon: "📢", description: "Sensational words in the headline",                                  fakeSignal: true,  group: "manipulation" },
    capital_word_ratio_body:  { label: "Shouting (CAPS)",      icon: "📣", description: "WORDS IN ALL CAPS for emphasis",                                     fakeSignal: true,  group: "manipulation" },
    objective_ratio:          { label: "Source Citations",     icon: "📰", description: "References to data, evidence, officials, records",                   fakeSignal: false, group: "credibility" },
    avg_sentence_length:      { label: "Sentence Complexity",  icon: "📝", description: "Longer sentences suggest careful, nuanced writing",                  fakeSignal: false, group: "credibility", normalizer: v => Math.min(v / 30, 1) },
    body_exclamations:        { label: "Exclamation Marks",    icon: "❗", description: "Count of ! in the article",                                          fakeSignal: true,  group: "style", normalizer: v => Math.min(v / 10, 1) },
    body_questions:           { label: "Rhetorical Questions", icon: "❓", description: "Count of ? in the article",                                          fakeSignal: true,  group: "style", normalizer: v => Math.min(v / 10, 1) },
};

const GROUPS = {
    language:     { label: "Language Patterns",   color: "#6366f1" },
    tone:         { label: "Emotional Tone",       color: "#f59e0b" },
    manipulation: { label: "Manipulation Signals", color: "#ef4444" },
    credibility:  { label: "Credibility Markers",  color: "#10b981" },
    style:        { label: "Writing Style",        color: "#8b5cf6" },
};

// ─── GAUGE BAR ─────────────────────────────────────────────────────────────────
function GaugeBar({ value, fakeSignal }) {
    const pct = Math.round(Math.min(Math.max(value, 0), 1) * 100);
    const barColor = fakeSignal
        ? pct > 60 ? "#ef4444" : pct > 30 ? "#f59e0b" : "#10b981"
        : pct > 60 ? "#10b981" : pct > 30 ? "#f59e0b" : "#94a3b8";
    return (
        <div style={{ marginTop: 6 }}>
            <div style={{ height: 8, background: "#1e293b", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: barColor, borderRadius: 99, transition: "width 0.8s cubic-bezier(0.34,1.56,0.64,1)" }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
                <span style={{ fontSize: 10, color: "#475569" }}>Low</span>
                <span style={{ fontSize: 10, color: "#94a3b8", fontWeight: 600 }}>{pct}%</span>
                <span style={{ fontSize: 10, color: "#475569" }}>High</span>
            </div>
        </div>
    );
}

// ─── FEATURE CARD ──────────────────────────────────────────────────────────────
function FeatureCard({ featureKey, value }) {
    const config = FEATURE_CONFIG[featureKey];
    if (!config) return null;
    const normalized = (config.normalizer || (v => v))(value);
    const groupColor = GROUPS[config.group]?.color || "#6366f1";
    return (
        <div
            style={{ background: "#0f172a", border: "1px solid #1e293b", borderTop: `3px solid ${groupColor}`, borderRadius: 12, padding: "14px 16px", minWidth: 180, flex: "1 1 180px", transition: "transform 0.2s, box-shadow 0.2s", cursor: "default" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 8px 24px ${groupColor}22`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
        >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 18 }}>{config.icon}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0" }}>{config.label}</span>
            </div>
            <p style={{ fontSize: 11, color: "#64748b", margin: "4px 0 8px", lineHeight: 1.4 }}>{config.description}</p>
            <GaugeBar value={normalized} fakeSignal={config.fakeSignal} />
        </div>
    );
}

// ─── VERDICT METER ─────────────────────────────────────────────────────────────
function VerdictMeter({ confidence, isReal }) {
    const angle = isReal ? -90 + (confidence / 100) * 90 : -90 - (confidence / 100) * 90;
    const cx = 100, cy = 90, r = 70;
    const toRad = d => (d * Math.PI) / 180;
    const nx = cx + r * 0.75 * Math.cos(toRad(angle));
    const ny = cy + r * 0.75 * Math.sin(toRad(angle));
    return (
        <svg width={200} height={110} style={{ overflow: "visible" }}>
            <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#1e293b" strokeWidth={14} />
            <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx} ${cy - r}`} fill="none" stroke="#ef444433" strokeWidth={14} />
            <path d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#10b98133" strokeWidth={14} />
            <text x={cx - r - 8} y={cy + 16} fontSize={10} fill="#ef4444" textAnchor="middle">FAKE</text>
            <text x={cx + r + 8} y={cy + 16} fontSize={10} fill="#10b981" textAnchor="middle">REAL</text>
            <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={isReal ? "#10b981" : "#ef4444"} strokeWidth={3} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={5} fill={isReal ? "#10b981" : "#ef4444"} />
            <text x={cx} y={cy + 22} textAnchor="middle" fontSize={13} fontWeight="bold" fill={isReal ? "#10b981" : "#ef4444"}>{confidence}% confident</text>
        </svg>
    );
}

// ─── AI SUMMARY BOX ────────────────────────────────────────────────────────────
function AISummaryBox({ summary }) {
    if (!summary) return null;
    const paragraphs = summary.split("\n\n").filter(Boolean);
    return (
        <div style={{ background: "#0a1628", border: "1px solid #1e3a5f", borderLeft: "4px solid #6366f1", borderRadius: 12, padding: "20px 24px", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#fff" }}>✦</div>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, color: "#6366f1", textTransform: "uppercase" }}>Analysis Summary</span>
                <span style={{ fontSize: 10, color: "#475569", marginLeft: "auto", background: "#1e293b", padding: "2px 8px", borderRadius: 99 }}>{paragraphs.length} insights</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {paragraphs.map((para, i) => (
                    <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                        <span style={{ fontSize: 10, color: "#334155", fontWeight: 700, minWidth: 20, marginTop: 3, fontFamily: "monospace" }}>{String(i + 1).padStart(2, "0")}</span>
                        <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.75, margin: 0, fontFamily: "Georgia, serif" }}>{para}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────────
export default function Analyze() {
    const [text, setText]           = useState("");
    const [result, setResult]       = useState(null);
    const [loading, setLoading]     = useState(false);
    const [activeTab, setActiveTab] = useState("overview");
    const [aiSummary, setAiSummary] = useState("");

    const MIN_WORDS = 20;
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    const tooShort  = wordCount < MIN_WORDS && text.trim().length > 0;

    const handleAnalyze = async () => {
        if (!text.trim() || tooShort) return;
        setLoading(true);
        setResult(null);
        setAiSummary("");

        try {
            const response = await fetch("http://localhost:5000/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text }),
            });

            const data = await response.json();

            if (data.error) {
                alert(data.error);
                return;
            }

            setResult(data);
            setActiveTab("overview");

            // Generate summary instantly — no API needed
            const summary = generateAISummary(text, data);
            setAiSummary(summary);

        } catch (err) {
            alert("Analysis failed. Make sure Flask backend is running on port 5000.\n\nRun: python app.py");
        } finally {
            setLoading(false);
        }
    };

    // Build feature lookup map
    const featureMap = {};
    if (result?.insights) {
        result.insights.forEach(({ feature, value }) => {
            featureMap[feature.toLowerCase().replace(/ /g, "_")] = value;
        });
    }

    // Warning pills
    const redFlags = Object.entries(FEATURE_CONFIG)
        .filter(([k, cfg]) => {
            if (!cfg.fakeSignal) return false;
            const v = featureMap[k] ?? 0;
            return (cfg.normalizer ? cfg.normalizer(v) : v) > 0.3;
        })
        .map(([, cfg]) => cfg.label);

    // Credibility pills
    const greenFlags = Object.entries(FEATURE_CONFIG)
        .filter(([k, cfg]) => {
            if (cfg.fakeSignal) return false;
            const v = featureMap[k] ?? 0;
            return (cfg.normalizer ? cfg.normalizer(v) : v) > 0.3;
        })
        .map(([, cfg]) => cfg.label);

    // Grouped feature cards
    const groupedFeatures = Object.entries(GROUPS).map(([gk, gm]) => ({
        ...gm, key: gk,
        features: Object.entries(FEATURE_CONFIG)
            .filter(([, c]) => c.group === gk)
            .map(([fk]) => ({ fk, value: featureMap[fk] ?? 0 })),
    }));

    const isReal = result?.credibility === "Likely Real";

    // ── STYLES ──
    const S = {
        page:    { minHeight: "100vh", background: "#020817", color: "#e2e8f0", fontFamily: "'DM Mono','Fira Code',monospace", padding: "0 0 80px" },
        header:  { background: "#0a1628", borderBottom: "1px solid #1e293b", padding: "20px 48px", display: "flex", alignItems: "center", gap: 12 },
        logo:    { fontSize: 22, fontWeight: 800, color: "#e2e8f0", letterSpacing: -1 },
        accent:  { color: "#6366f1" },
        main:    { maxWidth: 900, margin: "0 auto", padding: "48px 24px 0" },
        label:   { fontSize: 11, letterSpacing: 2, color: "#475569", textTransform: "uppercase", marginBottom: 8 },
        card:    { background: "#0f172a", border: "1px solid #1e293b", borderRadius: 16, padding: 24, marginBottom: 20 },
        tabBar:  { display: "flex", gap: 4, marginBottom: 24, background: "#0f172a", borderRadius: 10, padding: 4, border: "1px solid #1e293b" },
        tab:     a => ({ flex: 1, padding: "8px 16px", borderRadius: 7, background: a ? "#6366f1" : "transparent", color: a ? "#fff" : "#64748b", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, letterSpacing: 0.5, fontFamily: "inherit", transition: "all 0.2s" }),
        sec:     { fontSize: 11, letterSpacing: 2, color: "#475569", textTransform: "uppercase", marginBottom: 16, marginTop: 0 },
        pill:    c => ({ display: "inline-flex", alignItems: "center", padding: "4px 12px", borderRadius: 99, background: c + "22", color: c, fontSize: 11, fontWeight: 700, letterSpacing: 0.5 }),
        btn:     d => ({ padding: "10px 28px", borderRadius: 8, background: d ? "#1e293b" : "#6366f1", color: d ? "#475569" : "#fff", border: "none", cursor: d ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 700, letterSpacing: 0.5, transition: "all 0.2s" }),
        wc:      w => ({ fontSize: 12, color: w ? "#ef4444" : "#475569" }),
    };

    return (
        <div style={S.page}>
            {/* Header */}
            <div style={S.header}>
                <span style={S.logo}>Fake<span style={S.accent}>News</span>X</span>
                <span style={{ marginLeft: "auto", fontSize: 11, color: "#334155" }}>NLP • Machine Learning • 95% Accuracy</span>
            </div>

            <div style={S.main}>
                {/* Input */}
                <div style={S.card}>
                    <p style={S.label}>Paste Article or Paragraph</p>
                    <textarea
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder="Paste any news article, paragraph, or claim here (minimum 20 words)..."
                        style={{ width: "100%", minHeight: 140, background: "#020817", border: "1px solid #1e293b", borderRadius: 12, padding: 16, fontSize: 14, color: "#e2e8f0", resize: "vertical", outline: "none", fontFamily: "inherit", lineHeight: 1.7, boxSizing: "border-box", transition: "border-color 0.2s" }}
                        onFocus={e => e.target.style.borderColor = "#6366f1"}
                        onBlur={e => e.target.style.borderColor = "#1e293b"}
                    />
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
                        <button style={S.btn(loading || tooShort || !text.trim())} disabled={loading || tooShort || !text.trim()} onClick={handleAnalyze}>
                            {loading ? "Analyzing…" : "▶ Run Analysis"}
                        </button>
                        <span style={S.wc(tooShort)}>{wordCount} words {tooShort ? `— need at least ${MIN_WORDS}` : ""}</span>
                    </div>
                </div>

                {/* Spinner */}
                {loading && (
                    <div style={{ ...S.card, textAlign: "center", padding: 40 }}>
                        <div style={{ width: 40, height: 40, border: "3px solid #1e293b", borderTop: "3px solid #6366f1", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 0.8s linear infinite" }} />
                        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                        <p style={{ color: "#64748b", fontSize: 13 }}>Extracting 18 linguistic features…</p>
                    </div>
                )}

                {/* Results */}
                {result && !loading && (
                    <>
                        {/* Summary */}
                        <AISummaryBox summary={aiSummary} />

                        {/* Verdict */}
                        <div style={{ ...S.card, borderColor: isReal ? "#10b98144" : "#ef444444", background: isReal ? "#022c22" : "#1c0a0a", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 20 }}>
                            <div>
                                <p style={{ ...S.sec, marginBottom: 8 }}>Verdict</p>
                                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                    <span style={{ fontSize: 36 }}>{isReal ? "✅" : "🚨"}</span>
                                    <div>
                                        <div style={{ fontSize: 22, fontWeight: 800, color: isReal ? "#10b981" : "#ef4444" }}>{result.credibility}</div>
                                        <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{result.risk} Misinformation Risk</div>
                                    </div>
                                </div>
                            </div>
                            <VerdictMeter confidence={result.confidence} isReal={isReal} />
                        </div>

                        {/* Signal pills */}
                        {(redFlags.length > 0 || greenFlags.length > 0) && (
                            <div style={{ ...S.card, display: "flex", gap: 24, flexWrap: "wrap" }}>
                                {redFlags.length > 0 && (
                                    <div style={{ flex: 1, minWidth: 200 }}>
                                        <p style={S.sec}>⚠ Warning Signals</p>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                            {redFlags.map(f => <span key={f} style={S.pill("#ef4444")}>{f}</span>)}
                                        </div>
                                    </div>
                                )}
                                {greenFlags.length > 0 && (
                                    <div style={{ flex: 1, minWidth: 200 }}>
                                        <p style={S.sec}>✓ Credibility Signals</p>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                            {greenFlags.map(f => <span key={f} style={S.pill("#10b981")}>{f}</span>)}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Tabs */}
                        <div style={S.tabBar}>
                            {["overview", "details"].map(tab => (
                                <button key={tab} style={S.tab(activeTab === tab)} onClick={() => setActiveTab(tab)}>
                                    {tab === "overview" ? "📊 Feature Overview" : "🔬 Raw Data"}
                                </button>
                            ))}
                        </div>

                        {/* Overview tab */}
                        {activeTab === "overview" && (
                            <div>
                                {groupedFeatures.map(group => (
                                    <div key={group.key} style={{ marginBottom: 28 }}>
                                        <p style={{ ...S.sec, color: group.color, borderBottom: `1px solid ${group.color}33`, paddingBottom: 8 }}>{group.label}</p>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                                            {group.features.map(({ fk, value }) => <FeatureCard key={fk} featureKey={fk} value={value} />)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Details tab */}
                        {activeTab === "details" && (
                            <div style={S.card}>
                                <p style={S.sec}>Raw Feature Values</p>
                                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                                    <thead>
                                        <tr style={{ borderBottom: "1px solid #1e293b" }}>
                                            {["Feature", "Value", "Signal", "Score"].map(h => (
                                                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: "#475569", fontWeight: 600, letterSpacing: 1 }}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.insights?.map(({ feature, value }, i) => {
                                            const key = feature.toLowerCase().replace(/ /g, "_");
                                            const cfg = FEATURE_CONFIG[key];
                                            const norm = cfg?.normalizer ? cfg.normalizer(value) : value;
                                            const pct = Math.round(Math.min(Math.max(norm, 0), 1) * 100);
                                            const bc = cfg?.fakeSignal
                                                ? pct > 60 ? "#ef4444" : pct > 30 ? "#f59e0b" : "#10b981"
                                                : pct > 60 ? "#10b981" : "#94a3b8";
                                            return (
                                                <tr key={i} style={{ borderBottom: "1px solid #0f172a", background: i % 2 === 0 ? "transparent" : "#0f172a55" }}>
                                                    <td style={{ padding: "10px 12px", color: "#e2e8f0" }}>{cfg?.icon} {cfg?.label || feature}</td>
                                                    <td style={{ padding: "10px 12px", color: "#94a3b8" }}>{typeof value === "number" ? value.toFixed(4) : value}</td>
                                                    <td style={{ padding: "10px 12px" }}>
                                                        {cfg && <span style={S.pill(cfg.fakeSignal ? "#ef4444" : "#10b981")}>{cfg.fakeSignal ? "fake indicator" : "real indicator"}</span>}
                                                    </td>
                                                    <td style={{ padding: "10px 12px", minWidth: 100 }}>
                                                        <div style={{ height: 6, background: "#1e293b", borderRadius: 99, overflow: "hidden" }}>
                                                            <div style={{ height: "100%", width: `${pct}%`, background: bc, borderRadius: 99 }} />
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}