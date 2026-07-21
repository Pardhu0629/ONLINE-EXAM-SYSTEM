import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import StudentLogin from './pages/StudentLogin'
import InstructorLogin from './pages/InstructorLogin'
import StudentDashboard from './pages/StudentDashboard'
import Instructions from './pages/Instructions'
import ExamPage from './pages/ExamPage'
import ResultPage from './pages/ResultPage'
import InstructorDashboard from './pages/InstructorDashboard'
import ManageExams from './pages/ManageExams'
import ManageQuestions from './pages/ManageQuestions'
import ActivityLogs from './pages/ActivityLogs'
import AttemptDetails from './pages/AttemptDetails'
import NotFoundPage from './pages/NotFoundPage'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/instructor/login" element={<InstructorLogin />} />

        {/* Student Protected Routes */}
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/exam/instructions/:examId" element={<Instructions />} />
        <Route path="/student/exam/:examId" element={<ExamPage />} />
        <Route path="/student/result/:attemptId" element={<ResultPage />} />

        {/* Instructor Protected Routes */}
        <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
        <Route path="/instructor/exams" element={<ManageExams />} />
        <Route path="/instructor/exams/:examId/questions" element={<ManageQuestions />} />
        <Route path="/instructor/exams/:examId/logs" element={<ActivityLogs />} />
        <Route path="/instructor/attempts/:attemptId" element={<AttemptDetails />} />

        {/* 404 Fallback Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  )
}

export default App
