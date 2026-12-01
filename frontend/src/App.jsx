
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";
import {
  Activity, BrainCircuit, ChartNoAxesCombined, Clock3,
  Database, Play, RefreshCw, Sparkles, Target, Zap
} from "lucide-react";
import "./index.css";

const API = "http://127.0.0.1:8000";

const initialForm = {
  scenario_name: "Future Energy Demand",
  baseline_value: 1000,
  annual_growth_rate: 5,
  volatility: 10,
  years: 10,
  simulations: 5000,
  target_threshold: 1500,
  random_seed: 42
};

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2
  });
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("Connecting to CAUSALUME API...");
  const [activeTab, setActiveTab] = useState("overview");

  async function loadHistory() {
    setHistoryLoading(true);
    try {
      const response = await axios.get(`${API}/api/v1/simulations/history`);
      setHistory(response.data.simulations || []);
      setNotice("Backend connected · PostgreSQL available");
    } catch {
      setNotice("Backend unavailable · Start the FastAPI server");
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm(current => ({
      ...current,
      [name]: name === "scenario_name" ? value : Number(value)
    }));
  }

  async function runSimulation(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        ...form,
        target_threshold: form.target_threshold > 0
          ? form.target_threshold
          : null
      };
      const response = await axios.post(
        `${API}/api/v1/simulations/run`,
        payload
      );
      setResult(response.data);
      setActiveTab("overview");
      await loadHistory();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to run simulation. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  async function openSimulation(id) {
    setError("");
    try {
      const response = await axios.get(`${API}/api/v1/simulations/${id}`);
      setResult(response.data);
      setActiveTab("overview");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not load this simulation.");
    }
  }

  const summary = result?.summary;
  const chartData = result?.yearly_results || [];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><BrainCircuit size={25} /></div>
          <div>
            <div className="brand-name">CAUSALUME</div>
            <div className="brand-subtitle">FUTURE INTELLIGENCE</div>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <button
          className={`nav-item ${activeTab === "overview" ? "selected" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          <ChartNoAxesCombined size={18} /> Overview
        </button>
        <button
          className={`nav-item ${activeTab === "history" ? "selected" : ""}`}
          onClick={() => {
            setActiveTab("history");
            loadHistory();
          }}
        >
          <Clock3 size={18} /> Simulation history
        </button>

        <div className="sidebar-bottom">
          <div className="system-card">
            <span className="status-dot" />
            <div>
              <strong>System status</strong>
              <p>API connection</p>
            </div>
          </div>
          <div className="sidebar-version">CAUSALUME v1.1.0</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">WORKSPACE / {activeTab.toUpperCase()}</div>
            <h1>{activeTab === "history" ? "Simulation history" : "Future scenario studio"}</h1>
          </div>
          <div className="top-status">
            <span className="status-dot" />
            {notice}
          </div>
        </header>

        {error && <div className="error-banner">{error}</div>}

        {activeTab === "history" ? (
          <section className="panel history-panel">
            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR RESEARCH RECORDS</span>
                <h2>Saved simulations</h2>
              </div>
              <button className="secondary-button" onClick={loadHistory}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>
            {historyLoading ? (
              <p className="muted">Loading saved simulations...</p>
            ) : history.length === 0 ? (
              <p className="muted">No saved simulations yet. Run your first scenario.</p>
            ) : (
              <div className="history-list">
                {history.map(item => (
                  <button
                    className="history-row"
                    key={item.simulation_id}
                    onClick={() => openSimulation(item.simulation_id)}
                  >
                    <div className="history-icon"><Activity size={19} /></div>
                    <div className="history-info">
                      <strong>{item.scenario_name}</strong>
                      <span>Simulation #{item.simulation_id} · {item.model}</span>
                    </div>
                    <div className="history-value">
                      <strong>{formatNumber(item.summary?.final_mean)}</strong>
                      <span>Final mean</span>
                    </div>
                    <span className="open-label">Open →</span>
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            <section className="hero">
              <div className="hero-content">
                <div className="hero-tag"><Sparkles size={14} /> SCENARIO INTELLIGENCE ENGINE</div>
                <h2>Explore possible futures.<br /><span>Understand uncertainty.</span></h2>
                <p>
                  Run stochastic simulations, explore potential outcomes,
                  and examine the uncertainty behind complex systems.
                </p>
                <div className="hero-points">
                  <span><Zap size={15} /> Monte Carlo engine</span>
                  <span><Database size={15} /> Persistent research records</span>
                </div>
              </div>
              <div className="hero-art">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="orbit-core"><BrainCircuit size={48} /></div>
                <div className="orbit-node node-one" />
                <div className="orbit-node node-two" />
                <div className="orbit-node node-three" />
              </div>
            </section>

            <div className="workspace-grid">
              <section className="panel form-panel">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">MODEL CONFIGURATION</span>
                    <h2>Design a scenario</h2>
                  </div>
                  <span className="step-number">01</span>
                </div>

                <form onSubmit={runSimulation}>
                  <label className="field-label">Scenario name</label>
                  <input
                    name="scenario_name"
                    value={form.scenario_name}
                    onChange={updateField}
                    minLength="3"
                    maxLength="100"
                    required
                  />

                  <div className="field-grid">
                    <div>
                      <label className="field-label">Baseline value</label>
                      <input name="baseline_value" type="number" min="0.01" max="1000000000" step="any" value={form.baseline_value} onChange={updateField} required />
                    </div>
                    <div>
                      <label className="field-label">Annual growth (%)</label>
                      <input name="annual_growth_rate" type="number" min="-50" max="100" step="any" value={form.annual_growth_rate} onChange={updateField} required />
                    </div>
                    <div>
                      <label className="field-label">Volatility (%)</label>
                      <input name="volatility" type="number" min="0" max="100" step="any" value={form.volatility} onChange={updateField} required />
                    </div>
                    <div>
                      <label className="field-label">Forecast years</label>
                      <input name="years" type="number" min="1" max="30" value={form.years} onChange={updateField} required />
                    </div>
                    <div>
                      <label className="field-label">Simulation runs</label>
                      <input name="simulations" type="number" min="100" max="50000" value={form.simulations} onChange={updateField} required />
                    </div>
                    <div>
                      <label className="field-label">Target threshold</label>
                      <input name="target_threshold" type="number" min="0" step="any" value={form.target_threshold} onChange={updateField} />
                    </div>
                  </div>

                  <label className="field-label">Random seed</label>
                  <input name="random_seed" type="number" min="0" max="2147483647" value={form.random_seed} onChange={updateField} required />

                  <button className="run-button" type="submit" disabled={loading}>
                    {loading ? <RefreshCw className="spin" size={18} /> : <Play size={17} fill="currentColor" />}
                    {loading ? "Running simulation..." : "Run future simulation"}
                  </button>
                  <p className="form-footnote">Your completed simulation will be saved automatically.</p>
                </form>
              </section>

              <section className="results-column">
                <div className="section-heading results-title">
                  <div>
                    <span className="eyebrow">OUTPUT ANALYTICS</span>
                    <h2>Scenario intelligence</h2>
                  </div>
                  <span className="live-label"><span className="status-dot" /> RESULTS</span>
                </div>

                {summary ? (
                  <>
                    <div className="metric-grid">
                      <div className="metric-card">
                        <span>Final mean</span>
                        <strong>{formatNumber(summary.final_mean)}</strong>
                        <small>Average simulated outcome</small>
                      </div>
                      <div className="metric-card">
                        <span>Final median</span>
                        <strong>{formatNumber(summary.final_median)}</strong>
                        <small>Middle simulated outcome</small>
                      </div>
                      <div className="metric-card">
                        <span>Target probability</span>
                        <strong>{summary.probability_above_target_percent == null ? "—" : `${summary.probability_above_target_percent}%`}</strong>
                        <small>Paths reaching the threshold</small>
                      </div>
                      <div className="metric-card">
                        <span>Standard deviation</span>
                        <strong>{formatNumber(summary.standard_deviation)}</strong>
                        <small>Outcome dispersion</small>
                      </div>
                    </div>

                    <div className="panel chart-panel">
                      <div className="section-heading">
                        <div>
                          <span className="eyebrow">PROJECTED OUTCOMES</span>
                          <h2>{result.scenario_name}</h2>
                        </div>
                        <span className="chart-model">MONTE CARLO</span>
                      </div>
                      <div className="chart-wrap">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="meanGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#8b7cff" stopOpacity={0.32} />
                                <stop offset="95%" stopColor="#8b7cff" stopOpacity={0.01} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid stroke="#28334a" strokeDasharray="4 5" />
                            <XAxis dataKey="year" stroke="#9ba9c2" tickLine={false} axisLine={false} />
                            <YAxis stroke="#9ba9c2" tickLine={false} axisLine={false} tickFormatter={v => Number(v).toLocaleString("en-IN")} width={75} />
                            <Tooltip contentStyle={{ background: "#111b2e", border: "1px solid #34425d", borderRadius: 10, color: "#fff" }} />
                            <Legend />
                            <Area type="monotone" dataKey="optimistic" name="Optimistic (P90)" stroke="#36cda4" fill="transparent" strokeWidth={2} />
                            <Area type="monotone" dataKey="mean" name="Mean" stroke="#a99aff" fill="url(#meanGradient)" strokeWidth={3} />
                            <Area type="monotone" dataKey="median" name="Median" stroke="#5ba9ff" fill="transparent" strokeWidth={2} />
                            <Area type="monotone" dataKey="pessimistic" name="Pessimistic (P10)" stroke="#f0a35c" fill="transparent" strokeWidth={2} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="chart-caption">Yearly distribution across simulated paths. P10 and P90 represent the 10th and 90th percentiles.</div>
                    </div>

                    <div className="panel range-panel">
                      <div>
                        <span className="eyebrow">OUTCOME RANGE</span>
                        <h3>Final-year uncertainty interval</h3>
                      </div>
                      <div className="range-values">
                        <div><span>Pessimistic · P10</span><strong>{formatNumber(summary.pessimistic_p10)}</strong></div>
                        <div><span>Optimistic · P90</span><strong>{formatNumber(summary.optimistic_p90)}</strong></div>
                      </div>
                      <p className="research-note">{result.research_note}</p>
                      <span className="record-id">SAVED RECORD #{result.simulation_id}</span>
                    </div>
                  </>
                ) : (
                  <div className="empty-results panel">
                    <div className="empty-icon"><Target size={30} /></div>
                    <h3>Your results will appear here</h3>
                    <p>Configure a scenario and run the simulation to generate outcome distributions and analytics.</p>
                    <div className="empty-stats">
                      <span><Activity size={15} /> Stochastic modelling</span>
                      <span><Database size={15} /> Database persistence</span>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </>
        )}

        <footer className="footer">
          <span>CAUSALUME · FUTURE SCENARIO INTELLIGENCE</span>
          <span>Research simulations · Not guaranteed predictions</span>
        </footer>
      </main>
    </div>
  );
}
