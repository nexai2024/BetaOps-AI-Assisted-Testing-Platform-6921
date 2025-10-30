import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Features from './pages/Features';
import TestPlans from './pages/TestPlans';
import TestCycles from './pages/TestCycles';
import TestExecution from './pages/TestExecution';
import Issues from './pages/Issues';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import Login from './pages/Login';
import { useAuth } from './hooks/useAuth.jsx';
import LoadingSpinner from './components/LoadingSpinner';
import './App.css';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Router>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="min-h-screen bg-gray-50"
      >
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/projects/:id/features" element={<Features />} />
            <Route path="/projects/:id/test-plans" element={<TestPlans />} />
            <Route path="/projects/:id/test-cycles" element={<TestCycles />} />
            <Route path="/projects/:id/test-cycles/:cycleId/execute" element={<TestExecution />} />
            <Route path="/projects/:id/issues" element={<Issues />} />
            <Route path="/projects/:id/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </motion.div>
    </Router>
  );
}

export default App;