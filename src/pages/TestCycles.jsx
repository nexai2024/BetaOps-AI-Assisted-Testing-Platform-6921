import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import LoadingSpinner from '../components/LoadingSpinner';

const {
  FiArrowLeft, FiPlus, FiCpu, FiPlayCircle, FiCalendar, FiXCircle, FiPlay, FiSliders
} = FiIcons;

const TestCycles = () => {
  const { id: projectId } = useParams();

  const [project, setProject] = useState(null);
  const [cycles, setCycles] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Test Cycle Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newVersion, setNewVersion] = useState('');
  const [newBranch, setNewBranch] = useState('main');
  const [newCommit, setNewCommit] = useState('');
  const [newPlanId, setNewPlanId] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchProjectCyclesAndPlans = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch project details
      const projRes = await fetch(`/api/projects/${projectId}`);
      if (!projRes.ok) throw new Error('Failed to load project details');
      const projData = await projRes.json();
      setProject(projData);

      // Fetch cycles list
      const cyRes = await fetch(`/api/projects/${projectId}/test-cycles`);
      if (!cyRes.ok) throw new Error('Failed to load test cycles');
      const cyData = await cyRes.json();
      setCycles(cyData);

      // Fetch plans list
      const planRes = await fetch(`/api/projects/${projectId}/test-plans`);
      if (!planRes.ok) throw new Error('Failed to load test plans');
      const planData = await planRes.json();
      setPlans(planData);
      if (planData.length > 0) {
        setNewPlanId(planData[0].id);
      }

    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectCyclesAndPlans();
  }, [projectId]);

  const handleCreateCycle = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPlanId) {
      alert('Please fill in name and select a test plan');
      return;
    }

    setCreating(true);
    try {
      const response = await fetch(`/api/projects/${projectId}/test-cycles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          version: newVersion || null,
          branch: newBranch || null,
          commitSha: newCommit || null,
          testPlanId: newPlanId,
          status: 'IN_PROGRESS'
        })
      });

      if (!response.ok) throw new Error('Failed to create test cycle');

      // Reset & Reload
      setIsModalOpen(false);
      setNewName('');
      setNewVersion('');
      setNewBranch('main');
      setNewCommit('');
      await fetchProjectCyclesAndPlans();
    } catch (err) {
      alert(err.message || 'Error creating test cycle');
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
            <span className="text-gray-700 font-medium">Test Cycles</span>
          </div>
          <div className="flex items-center space-x-3">
            <Link to={`/projects/${projectId}`} className="text-gray-500 hover:text-gray-700">
              <SafeIcon icon={FiArrowLeft} className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Active Test Cycles</h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Monitor and execute test cycles for version tracking, branch verification, and code commits
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            if (plans.length === 0) {
              alert('Please create at least one Test Plan first!');
              return;
            }
            setIsModalOpen(true);
          }}
          className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
        >
          <SafeIcon icon={FiPlus} className="mr-2 h-4 w-4" />
          Create Test Cycle
        </motion.button>
      </div>

      {/* Test Cycles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cycles.map((cy) => (
          <div key={cy.id} className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">{cy.name}</h3>
                <span className="text-xs text-gray-500 flex items-center mt-1">
                  <SafeIcon icon={FiCalendar} className="mr-1 h-3.5 w-3.5" />
                  Started: {new Date(cy.createdAt).toLocaleDateString()}
                </span>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                {cy.status}
              </span>
            </div>

            <div className="border-t border-gray-100 py-3.5 my-3.5 text-xs text-gray-600 space-y-2">
              <p className="flex items-center">
                <SafeIcon icon={FiSliders} className="mr-2 h-4 w-4 text-gray-400" />
                <span className="font-semibold text-gray-700 mr-1.5">Scope Plan:</span> {cy.testPlan?.name || 'Default Regression'}
              </p>
              {cy.version && (
                <p className="flex items-center">
                  <SafeIcon icon={FiCalendar} className="mr-2 h-4 w-4 text-gray-400" />
                  <span className="font-semibold text-gray-700 mr-1.5">Release Version:</span> {cy.version}
                </p>
              )}
              {cy.branch && (
                <p className="flex items-center">
                  <SafeIcon icon={FiArrowLeft} className="mr-2 h-4 w-4 text-gray-400" />
                  <span className="font-semibold text-gray-700 mr-1.5">Branch:</span> {cy.branch}
                </p>
              )}
              {cy.commitSha && (
                <p className="flex items-center font-mono bg-gray-50 px-2 py-1 rounded w-fit text-[11px]">
                  <SafeIcon icon={FiCpu} className="mr-2 h-3.5 w-3.5 text-gray-400" />
                  <span className="font-semibold text-gray-700 mr-1.5">Commit:</span> {cy.commitSha}
                </p>
              )}
            </div>

            <div className="flex justify-end pt-2">
              <Link
                to={`/projects/${projectId}/test-cycles/${cy.id}/execute`}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-semibold rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                <SafeIcon icon={FiPlayCircle} className="mr-2 h-4 w-4" />
                Execute Kanban Board
              </Link>
            </div>
          </div>
        ))}

        {cycles.length === 0 && (
          <div className="col-span-full text-center py-16 text-gray-500 bg-white border border-gray-200 rounded-lg">
            <SafeIcon icon={FiPlayCircle} className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No test cycles created</h3>
            <p className="mt-1 text-xs text-gray-400">Launch a test cycle to start executing test cases and uploading evidence</p>
          </div>
        )}
      </div>

      {/* New Test Cycle Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black/50" onClick={() => setIsModalOpen(false)} />
            <div className="flex min-h-screen items-center justify-center p-4">
              <motion.form
                onSubmit={handleCreateCycle}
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

                <h3 className="text-lg font-bold text-gray-900 mb-4">Create Test Cycle</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Cycle Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Release v2.1.0 - Cycle 1"
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Select Scope Plan *
                    </label>
                    <select
                      value={newPlanId}
                      onChange={(e) => setNewPlanId(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      {plans.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Release Version
                    </label>
                    <input
                      type="text"
                      value={newVersion}
                      onChange={(e) => setNewVersion(e.target.value)}
                      placeholder="e.g. 2.1.0"
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Target Branch
                    </label>
                    <input
                      type="text"
                      value={newBranch}
                      onChange={(e) => setNewBranch(e.target.value)}
                      placeholder="e.g. release/2.1.0"
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Commit SHA
                    </label>
                    <input
                      type="text"
                      value={newCommit}
                      onChange={(e) => setNewCommit(e.target.value)}
                      placeholder="e.g. abc123def456"
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500"
                    />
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
                    {creating ? 'Launching...' : 'Launch Cycle'}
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

export default TestCycles;
