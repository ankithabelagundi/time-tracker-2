import Login from "./components/Login"
import Dashboard from "./components/Dashboard"
import { useAuth } from "./context/AuthContext"

export default function App() {
  const { user } = useAuth()
  return <div className="app">{user ? <Dashboard /> : <Login />}</div>
}
