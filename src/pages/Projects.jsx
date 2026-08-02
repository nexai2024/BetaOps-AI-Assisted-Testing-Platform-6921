import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiFetch } from '../lib/api';

const { 
  FiPlus, FiSearch, FiFilter, FiMoreHorizontal, FiGitBranch,
  FiUsers, FiActivity, FiShield, FiAlertTriangle, FiCheckCircle, FiXCircle
} = FiIcons;

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState('all');

  // Create Project Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectRisk, setNewProjectRisk] = useState('LOW');
  const [newProjectCompliance, setNewProjectCompliance] = useState(false);
  const [creating, setCreating] = useState(false);

  // Fetch Projects from API
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await apiFetch('/api/projects');
      if (!res.ok) throw new Error('Failed to load projects');
      const data = await res.json();
      setProjects(data);
    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    setCreating(true);
    try {
      const response = await apiFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: newProjectName,
          description: newProjectDesc,
          riskLevel: newProjectRisk,
          complianceMode: newProjectCompliance,
          repositories: [],
          environments: ['development', 'staging', 'production']
        })
      });

      if (!response.ok) throw new Error('Failed to create project');

      // Close modal and refresh list
      setIsModalOpen(false);
      setNewProjectName('');
      setNewProjectDesc('');
      setNewProjectRisk('LOW');
      setNewProjectCompliance(false);
      await fetchProjects();
    } catch (err) {
      alert(err.message || 'Error creating project');
    } finally {
      setCreating(false);
    }
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = (project.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (project.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterBy === 'all' || 
                         (filterBy === 'active' && project.riskLevel !== 'CRITICAL') || // active or other definition
                         (filterBy === 'compliance' && project.complianceMode) ||
                         (filterBy === 'high-risk' && (project.riskLevel === 'HIGH' || project.riskLevel === 'CRITICAL'));
    
    return matchesSearch && matchesFilter;
  });

  const getRiskColor = (riskLevel) => {
    switch (riskLevel?.toUpperCase()) {
      case 'CRITICAL': return 'bg-red-200 text-red-900 font-bold';
      case 'HIGH': return 'bg-red-100 text-red-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'LOW': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPassRateColor = (passRate) => {
    if (!passRate || passRate >= 90) return 'text-green-600';
    if (passRate >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (loading) return <div className="flex justify-center py-24"><LoadingSpinner /></div>;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
            <p className="mt-1 text-sm text-gray-600">
              Manage your applications under test and their configurations
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
          >
            <SafeIcon icon={FiPlus} className="mr-2 h-4 w-4" />
            New Project
          </motion.button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <SafeIcon icon={FiSearch} className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm"
          >
            <option value="all">All Projects</option>
            <option value="active">Active</option>
            <option value="compliance">Compliance Mode</option>
            <option value="high-risk">High Risk</option>
          </select>
          <button className="p-2 text-gray-400 hover:text-gray-600 border border-gray-300 rounded-lg bg-white">
            <SafeIcon icon={FiFilter} className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {filteredProjects.map((project, index) => {
          const passRate = project.passRate || 100; // fallback if none

          return (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <Link
                      to={`/projects/${project.id}`}
                      className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                    >
                      {project.name}
                    </Link>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                      {project.description || 'No description provided.'}
                    </p>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <SafeIcon icon={FiMoreHorizontal} className="h-5 w-5" />
                  </button>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRiskColor(project.riskLevel)}`}>
                    {project.riskLevel} risk
                  </span>
                  {project.regulatoryRegime && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                      <SafeIcon icon={FiShield} className="mr-1 h-3 w-3" />
                      {project.regulatoryRegime}
                    </span>
                  )}
                  {project.complianceMode && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      Compliance Mode
                    </span>
                  )}
                </div>

                {/* Stats */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-gray-600">
                      <SafeIcon icon={FiGitBranch} className="mr-2 h-4 w-4" />
                      {(project.repositories || []).length} repo{project.repositories?.length !== 1 ? 's' : ''}
                    </div>
                    <div className="flex items-center text-gray-600">
                      <SafeIcon icon={FiUsers} className="mr-2 h-4 w-4" />
                      {project.activeTesters || 8} testers
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-gray-600">
                      <SafeIcon icon={FiActivity} className="mr-2 h-4 w-4" />
                      {(project.environments || []).length} environments
                    </div>
                    <div className={`flex items-center font-medium ${getPassRateColor(passRate)}`}>
                      <SafeIcon
                        icon={passRate >= 90 ? FiCheckCircle : FiActivity}
                        className="mr-2 h-4 w-4"
                      />
                      {passRate}% pass rate
                    </div>
                  </div>

                  {/* Pass Rate Bar */}
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        passRate >= 90 ? 'bg-green-600' : 'bg-yellow-600'
                      }`}
                      style={{ width: `${passRate}%` }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center text-xs text-gray-500">
                  <span>Owner: {project.owner?.name || 'Demo'}</span>
                  <span>Created: {new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filteredProjects.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <SafeIcon icon={FiSearch} className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No projects found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search or filter criteria.
          </p>
        </motion.div>
      )}

      {/* New Project Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black/50" onClick={() => setIsModalOpen(false)} />
            <div className="flex min-h-screen items-center justify-center p-4">
              <motion.form
                onSubmit={handleCreateProject}
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="relative bg-white rounded-xl shadow-xl max-w-md w-full p-6"
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                  <SafeIcon icon={FiXCircle} className="h-6 w-6" />
                </button>

                <h3 className="text-lg font-bold text-gray-900 mb-4">Create New Project</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Project Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="e.g. TodoApp SPA"
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Description
                    </label>
                    <textarea
                      value={newProjectDesc}
                      onChange={(e) => setNewProjectDesc(e.target.value)}
                      placeholder="Describe the application under test..."
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Risk Level
                    </label>
                    <select
                      value={newProjectRisk}
                      onChange={(e) => setNewProjectRisk(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="LOW">Low Risk</option>
                      <option value="MEDIUM">Medium Risk</option>
                      <option value="HIGH">High Risk</option>
                      <option value="CRITICAL">Critical Risk</option>
                    </select>
                  </div>

                  <div className="flex items-center">
                    <input
                      id="compliance"
                      type="checkbox"
                      checked={newProjectCompliance}
                      onChange={(e) => setNewProjectCompliance(e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <label htmlFor="compliance" className="ml-2 block text-xs font-bold text-gray-500 uppercase tracking-wide">
                      Enable Compliance Mode
                    </label>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm"
                  >
                    {creating ? 'Creating...' : 'Create Project'}
                  </button>
                </div>
              </motion.form>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Projects;
