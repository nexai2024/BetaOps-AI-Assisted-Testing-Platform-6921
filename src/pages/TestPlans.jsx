import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import LoadingSpinner from '../components/LoadingSpinner';

const {
  FiArrowLeft, FiPlus, FiFileText, FiTag, FiCheckCircle, FiShield, FiXCircle, FiSliders
} = FiIcons;

const TestPlans = () => {
  const { id: projectId } = useParams();

  const [project, setProject] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Test Plan Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTemplate, setNewTemplate] = useState('regression');
  const [creating, setCreating] = useState(false);

  const fetchProjectAndPlans = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch project details
      const projRes = await fetch(`/api/projects/${projectId}`);
      if (!projRes.ok) throw new Error('Failed to load project details');
      const projData = await projRes.json();
      setProject(projData);

      // Fetch test plans
      const planRes = await fetch(`/api/projects/${projectId}/test-plans`);
      if (!planRes.ok) throw new Error('Failed to load test plans');
      const planData = await planRes.json();
      setPlans(planData);

    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectAndPlans();
  }, [projectId]);

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setCreating(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/test-plans`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          description: newDesc || null,
          template: newTemplate,
          requiredSignoffs: ['MAINTAINER']
        })
      });

      if (!response.ok) throw new Error('Failed to create test plan');

      // Reset & Reload
      setIsModalOpen(false);
      setNewName('');
      setNewDesc('');
      setNewTemplate('regression');
      await fetchProjectAndPlans();
    } catch (err) {
      alert(err.message || 'Error creating test plan');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div className="flex justify-center py-24"><LoadingSpinner /></div>;
  if (error) return <div className="p-8 text-center bg-red-50 border border-red-200 text-red-700 rounded-lg m-4">{error}</div>;

  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-gray-500 mb-1">
            <Link to="/projects" className="hover:text-blue-600">Projects</Link>
            <span>/</span>
            <Link to={`/projects/${projectId}`} className="hover:text-blue-600">{project?.name || 'Project'}</Link>
            <span>/</span>
            <span className="text-gray-700 font-medium">Test Plans</span>
          </div>
          <div className="flex items-center space-x-3">
            <Link to={`/projects/${projectId}`} className="text-gray-500 hover:text-gray-700">
              <SafeIcon icon={FiArrowLeft} className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Test Plans</h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Create high-level test plans, define quality criteria, and manage required review approvals
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsModalOpen(true)}
          className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
        >
          <SafeIcon icon={FiPlus} className="mr-2 h-4 w-4" />
          Create Test Plan
        </motion.button>
      </div>

      {/* Test Plans List */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-xs divide-y divide-gray-100 overflow-hidden">
        {plans.map((plan) => (
          <div key={plan.id} className="p-6 flex items-start justify-between hover:bg-gray-50/50 transition-colors">
            <div className="flex items-start space-x-3.5">
              <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg mt-0.5">
                <SafeIcon icon={FiFileText} className="h-5 w-5" />
              </div>
              <div>
                <span className="text-base font-semibold text-gray-900 block">{plan.name}</span>
                {plan.description && (
                  <p className="text-xs text-gray-600 mt-1.5 flex items-center">
                    {plan.description}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 mt-3 text-xs text-gray-500">
                  <span className="inline-flex items-center bg-gray-100 px-2.5 py-0.5 rounded-full font-medium">
                    <SafeIcon icon={FiSliders} className="mr-1 h-3.5 w-3.5" />
                    Template: {plan.template || 'Default'}
                  </span>
                  <span className="inline-flex items-center bg-indigo-50 text-indigo-700 border border-indigo-100 px-2.5 py-0.5 rounded-full font-medium">
                    <SafeIcon icon={FiShield} className="mr-1 h-3.5 w-3.5 text-indigo-500" />
                    Review: {(plan.requiredSignoffs || []).join(', ') || 'None'}
                  </span>
                  <span className="inline-flex items-center text-green-700 bg-green-50 border border-green-100 px-2.5 py-0.5 rounded-full font-medium">
                    <SafeIcon icon={FiCheckCircle} className="mr-1 h-3.5 w-3.5" />
                    Status: Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {plans.length === 0 && (
          <div className="text-center py-16 text-gray-500 bg-gray-50/30">
            <SafeIcon icon={FiFileText} className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No test plans found</h3>
            <p className="mt-1 text-xs text-gray-400">Create high-level test scopes before launching test cycles</p>
          </div>
        )}
      </div>

      {/* New Test Plan Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black/50" onClick={() => setIsModalOpen(false)} />
            <div className="flex min-h-screen items-center justify-center p-4">
              <motion.form
                onSubmit={handleCreatePlan}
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

                <h3 className="text-lg font-bold text-gray-900 mb-4">Create Test Plan</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Plan Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Release v2.1.0"
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Description
                    </label>
                    <textarea
                      value={newDesc}
                      onChange={(e) => setNewDesc(e.target.value)}
                      placeholder="e.g. Comprehensive scope of tests for Release 2.1.0 regression..."
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Template Schema
                    </label>
                    <select
                      value={newTemplate}
                      onChange={(e) => setNewTemplate(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="regression">Regression Testing</option>
                      <option value="sanity">Sanity Check</option>
                      <option value="hipaa">HIPAA Compliance Template</option>
                      <option value="security">OWASP Security Audit</option>
                    </select>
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
                    {creating ? 'Creating...' : 'Create Plan'}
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

export default TestPlans;
