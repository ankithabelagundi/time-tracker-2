import { useEffect, useState } from "react"
import { signOut } from "firebase/auth"
import { auth } from "../firebase/firebase"
import { useAuth } from "../context/AuthContext"

/* --------- CHART IMPORTS --------- */
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js"
import { Bar } from "react-chartjs-2"

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
)

/* --------- CONSTANT --------- */
const STORAGE_KEY = "time-tracker-sessions"

export default function Dashboard() {
  const { user } = useAuth()

  /* --------- STATE --------- */
  const [task, setTask] = useState("")
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState([])
  const [mode, setMode] = useState("timer") // timer | pomodoro
  const [pomodoroPhase, setPomodoroPhase] = useState("work") // work | break

  /* --------- LOAD SAVED DATA --------- */
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    setSessions(saved)
  }, [])

  /* --------- TIMER --------- */
  useEffect(() => {
    let interval
    if (running) {
      interval = setInterval(() => {
        setSeconds((s) => s + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [running])

  /* --------- FORMAT TIME --------- */
  const formatTime = (s) => {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    return `${String(h).padStart(2, "0")}:${String(m).padStart(
      2,
      "0"
    )}:${String(sec).padStart(2, "0")}`
  }

  /* --------- START --------- */
  const start = () => {
    if (!task && mode === "timer") {
      alert("Enter task name")
      return
    }
    setSeconds(0)
    setRunning(true)
  }

  /* --------- STOP & SAVE --------- */
  const stop = () => {
    setRunning(false)

    const today = new Date().toISOString().split("T")[0]

    const newSession = {
      task: mode === "pomodoro" ? "Pomodoro Session" : task,
      duration: seconds,
      date: today,
      type: mode,
    }

    const updated = [newSession, ...sessions]
    setSessions(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

    setTask("")
    setSeconds(0)
  }

  /* --------- DAILY TOTAL --------- */
  const today = new Date().toISOString().split("T")[0]
  const todaySessions = sessions.filter((s) => s.date === today)

  const todayTotal = todaySessions.reduce(
    (sum, s) => sum + s.duration,
    0
  )

  /* --------- POMODORO LOGIC --------- */
  useEffect(() => {
    if (mode !== "pomodoro" || !running) return

    const limit = pomodoroPhase === "work" ? 1500 : 300

    if (seconds >= limit) {
      stop()
      setPomodoroPhase(
        pomodoroPhase === "work" ? "break" : "work"
      )
      alert(
        pomodoroPhase === "work"
          ? "Break time ☕"
          : "Work time 💪"
      )
    }
  }, [seconds])

  /* --------- CHART DATA --------- */
  const chartData = {
    labels: todaySessions.map((s) => s.task),
    datasets: [
      {
        label: "Time spent (minutes)",
        data: todaySessions.map((s) =>
          Math.round(s.duration / 60)
        ),
        backgroundColor: "#22d3ee",
      },
    ],
  }

  /* --------- EXPORT CSV --------- */
  const exportCSV = () => {
    const header = "Task,Duration(seconds),Date\n"
    const rows = sessions
      .map((s) => `${s.task},${s.duration},${s.date}`)
      .join("\n")

    const blob = new Blob([header + rows], {
      type: "text/csv",
    })
    const url = URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = "time-tracker-data.csv"
    a.click()

    URL.revokeObjectURL(url)
  }

  /* --------- UI --------- */
  return (
    <div className="card fade-in">
      <h1>⏱ Time Tracker</h1>
      <p>Welcome, {user.displayName}</p>

      {/* MODE SWITCH */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button
          className="btn"
          onClick={() => setMode("timer")}
          style={{ opacity: mode === "timer" ? 1 : 0.5 }}
        >
          Timer
        </button>
        <button
          className="btn"
          onClick={() => setMode("pomodoro")}
          style={{ opacity: mode === "pomodoro" ? 1 : 0.5 }}
        >
          Pomodoro
        </button>
      </div>

      {mode === "timer" && (
        <input
          className="input"
          placeholder="What are you working on?"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          disabled={running}
        />
      )}

      {mode === "pomodoro" && (
        <p>
          Mode:{" "}
          {pomodoroPhase === "work" ? "Work 💻" : "Break ☕"}
        </p>
      )}

      <h2>{formatTime(seconds)}</h2>

      {!running ? (
        <button className="btn" onClick={start}>
          Start
        </button>
      ) : (
        <button className="btn" onClick={stop}>
          Stop & Save
        </button>
      )}

      <p style={{ marginTop: 15 }}>
        Today Total: <b>{formatTime(todayTotal)}</b>
      </p>

      {/* HISTORY */}
      {sessions.length > 0 && (
        <div style={{ marginTop: 20, textAlign: "left" }}>
          <p style={{ fontWeight: 600 }}>History</p>
          {sessions.slice(0, 5).map((s, i) => (
            <p key={i} style={{ fontSize: 14, opacity: 0.85 }}>
              • {s.task} — {formatTime(s.duration)}
            </p>
          ))}
        </div>
      )}

      {/* CHART */}
      {todaySessions.length > 0 && (
        <div style={{ marginTop: 25 }}>
          <p style={{ fontWeight: 600 }}>Today’s Activity</p>
          <Bar data={chartData} />
        </div>
      )}

      {/* EXPORT */}
      <button
        className="btn"
        style={{ marginTop: 12 }}
        onClick={exportCSV}
      >
        Export Data (CSV)
      </button>

      <button
        className="btn"
        style={{ marginTop: 12, background: "#020617" }}
        onClick={() => signOut(auth)}
      >
        Logout
      </button>
    </div>
  )
}
