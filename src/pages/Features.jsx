import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import LoadingSpinner from '../components/LoadingSpinner';

const {
  FiArrowLeft, FiPlus, FiTag, FiFileText, FiTrash2, FiFolder, FiXCircle, FiFolderPlus
} = FiIcons;

const Features = () => {
  const { id: projectId } = useParams();

  const [project, setProject] = useState(null);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Feature Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFeatureName, setNewFeatureName] = useState('');
  const [newFeatureDesc, setNewFeatureDesc] = useState('');
  const [newFeatureParent, setNewFeatureParent] = useState('');
  const [newFeatureTags, setNewFeatureTags] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchProjectAndFeatures = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch project details
      const projRes = await fetch(`/api/projects/${projectId}`);
      if (!projRes.ok) throw new Error('Failed to load project details');
      const projData = await projRes.json();
      setProject(projData);

      // Fetch features list
      const featRes = await fetch(`/api/projects/${projectId}/features`);
      if (!featRes.ok) throw new Error('Failed to load features');
      const featData = await featRes.json();
      setFeatures(featData);

    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectAndFeatures();
  }, [projectId]);

  const handleCreateFeature = async (e) => {
    e.preventDefault();
    if (!newFeatureName.trim()) return;

    setCreating(true);
    try {
      // Parse tags (comma separated)
      const tagsArray = newFeatureTags
        ? newFeatureTags.split(',').map(t => t.trim()).filter(Boolean)
        : [];

      const response = await fetch(`/api/projects/${projectId}/features`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newFeatureName,
          description: newFeatureDesc || null,
          parentId: newFeatureParent || null,
          tags: tagsArray
        })
      });

      if (!response.ok) throw new Error('Failed to create feature');

      // Reset & Reload
      setIsModalOpen(false);
      setNewFeatureName('');
      setNewFeatureDesc('');
      setNewFeatureParent('');
      setNewFeatureTags('');
      await fetchProjectAndFeatures();
    } catch (err) {
      alert(err.message || 'Error creating feature');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteFeature = async (id) => {
    if (!window.confirm('Are you sure you want to delete this feature? Child features will also be affected.')) return;

    try {
      const response = await fetch(`/api/features/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete feature');
      await fetchProjectAndFeatures();
    } catch (err) {
      alert(err.message || 'Error deleting feature');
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
            <span className="text-gray-700 font-medium">Features</span>
          </div>
          <div className="flex items-center space-x-3">
            <Link to={`/projects/${projectId}`} className="text-gray-500 hover:text-gray-700">
              <SafeIcon icon={FiArrowLeft} className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">Features Hierarchy</h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Define hierarchical application components and tags for targeted test cycles
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsModalOpen(true)}
          className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none"
        >
          <SafeIcon icon={FiPlus} className="mr-2 h-4 w-4" />
          Add Feature
        </motion.button>
      </div>

      {/* Features List */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-xs divide-y divide-gray-100 overflow-hidden">
        {features.map((feature) => (
          <div key={feature.id} className="p-5 flex items-start justify-between hover:bg-gray-50/50 transition-colors">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg mt-0.5">
                <SafeIcon icon={FiFolder} className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-semibold text-gray-900">{feature.name}</span>
                  {feature.parent && (
                    <span className="inline-flex items-center text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 font-medium">
                      Sub of: {feature.parent.name}
                    </span>
                  )}
                </div>
                {feature.description && (
                  <p className="text-xs text-gray-500 mt-1 flex items-center">
                    <SafeIcon icon={FiFileText} className="mr-1 h-3.5 w-3.5 text-gray-400" />
                    {feature.description}
                  </p>
                )}
                {feature.tags && feature.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {feature.tags.map((tag, i) => (
                      <span key={i} className="inline-flex items-center text-[10px] px-2 py-0.5 rounded-full font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                        <SafeIcon icon={FiTag} className="mr-0.5 h-2.5 w-2.5 text-indigo-500" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => handleDeleteFeature(feature.id)}
              className="p-1.5 text-gray-400 hover:text-red-600 transition-colors rounded-lg hover:bg-gray-100"
            >
              <SafeIcon icon={FiTrash2} className="h-4 w-4" />
            </button>
          </div>
        ))}

        {features.length === 0 && (
          <div className="text-center py-16 text-gray-500 bg-gray-50/30">
            <SafeIcon icon={FiFolderPlus} className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-semibold text-gray-900">No features created</h3>
            <p className="mt-1 text-xs text-gray-400">Add hierarchy and structure to organize your tests</p>
          </div>
        )}
      </div>

      {/* New Feature Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black/50" onClick={() => setIsModalOpen(false)} />
            <div className="flex min-h-screen items-center justify-center p-4">
              <motion.form
                onSubmit={handleCreateFeature}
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

                <h3 className="text-lg font-bold text-gray-900 mb-4">Add Project Feature</h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Feature Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newFeatureName}
                      onChange={(e) => setNewFeatureName(e.target.value)}
                      placeholder="e.g. Task Management"
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Parent Feature
                    </label>
                    <select
                      value={newFeatureParent}
                      onChange={(e) => setNewFeatureParent(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="">None (Top-level feature)</option>
                      {features.filter(f => !f.parentId).map(f => (
                        <option key={f.id} value={f.id}>{f.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Description
                    </label>
                    <textarea
                      value={newFeatureDesc}
                      onChange={(e) => setNewFeatureDesc(e.target.value)}
                      placeholder="e.g. Core task CRUD operations..."
                      rows={2.5}
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                      Tags (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={newFeatureTags}
                      onChange={(e) => setNewFeatureTags(e.target.value)}
                      placeholder="e.g. core, auth, critical"
                      className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                    {creating ? 'Adding...' : 'Add Feature'}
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

export default Features;
