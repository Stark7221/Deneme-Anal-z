import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Courses from './pages/Courses';
import AddExam from './pages/AddExam';
import ExamDetail from './pages/ExamDetail';
import Reports from './pages/Reports';
import CourseAnalysis from './pages/CourseAnalysis';
import './App.css';

function App() {
  const isAuthenticated = !!localStorage.getItem('token');

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/login" element={<Navigate to="/" />} />
        <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />

        <Route path="/dashboard" element={isAuthenticated ? <Home /> : <Navigate to="/" />} />
        <Route path="/courses" element={isAuthenticated ? <Courses /> : <Navigate to="/" />} />
        <Route path="/analysis/:courseId" element={isAuthenticated ? <CourseAnalysis /> : <Navigate to="/" />} />
        <Route path="/add-exam" element={isAuthenticated ? <AddExam /> : <Navigate to="/" />} />
        <Route path="/exams/:id" element={isAuthenticated ? <ExamDetail /> : <Navigate to="/" />} />
        <Route path="/reports" element={isAuthenticated ? <Reports /> : <Navigate to="/" />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
