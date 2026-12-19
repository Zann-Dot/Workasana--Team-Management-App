import { Navigate, Route, Routes } from "react-router"
import LandingPage from "./pages/Landing"
import MainLayout from "./routes/MainLayout"
import LoginPage from "./pages/auth/Login"
import SignupPage from "./pages/auth/Signup"
import Dashboard from "./pages/Dashboard"
import GuestRoutes from "./routes/GuestRoutes"
import ProtectedRoutes from "./routes/ProtectedRoutes"
import ForgetPassword from "./pages/auth/ForgetPassword"
import Projects from "./pages/Projects"
import ProjectView from "./pages/ProjectView"
import ProjectReview from "./pages/ProjectReview"
import TaskView from "./pages/TaskView"
import TaskList from "./pages/TaskList"
import Teams from "./pages/Teams"
import TeamView from "./pages/TeamView"
import Reports from "./pages/Reports"
import MyAccount from "./pages/MyAccount"

export function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route element={<GuestRoutes />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="login/forget-password" element={<ForgetPassword />} />
          <Route path="signup" element={<SignupPage />} />
        </Route>

        <Route element={<ProtectedRoutes />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectView />} />
          <Route path="projects/:id/review" element={<ProjectReview />} />
          <Route path="tasks" element={<TaskList />} />
          <Route path="tasks/:id" element={<TaskView />} />
          <Route path="teams" element={<Teams />} />
          <Route path="teams/:id" element={<TeamView />} />
          <Route path="reports" element={<Reports />} />
          <Route path="account" element={<MyAccount />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="dashboard" replace />} />
    </Routes>
  )
}

export default App
