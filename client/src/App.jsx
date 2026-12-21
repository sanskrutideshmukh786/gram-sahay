import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import FileComplaint from './pages/FileComplaint';
import MyComplaints from './pages/MyComplaints';
import ComplaintDetail from './pages/ComplaintDetail';
import OfficialDashboard from './pages/OfficialDashboard';
import BudgetTransparency from './pages/BudgetTransparency';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Home />} />
        <Route
          path="/complaints/new"
          element={
            <ProtectedRoute role="citizen">
              <FileComplaint />
            </ProtectedRoute>
          }
        />
        <Route
          path="/complaints/mine"
          element={
            <ProtectedRoute role="citizen">
              <MyComplaints />
            </ProtectedRoute>
          }
        />
        <Route path="/complaints/:id" element={<ComplaintDetail />} />
        <Route path="/budget" element={<BudgetTransparency />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="official">
              <OfficialDashboard />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}