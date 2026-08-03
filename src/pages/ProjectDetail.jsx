import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import ReactECharts from 'echarts-for-react';
import LoadingSpinner from '../components/LoadingSpinner';

const { 
  FiArrowLeft, FiGitBranch, FiUsers, FiActivity, FiShield,
  FiSettings, FiPlus, FiCheckCircle, FiAlertTriangle,
  FiClock, FiBarChart3, FiList, FiPlay, FiTag
} = FiIcons;

const ProjectDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');

  const [project, setProject] = useState(null);
  const [features, setFeatures] = useState([]);
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAllProjectData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch project details
      const projRes = await fetch(`/api/projects/${id}`);
      if (!projRes.ok) throw new Error('Failed to load project');
      const projData = await projRes.json();
      setProject(projData);

      // Fetch features
      const featRes = await fetch(`/api/projects/${id}/features`);
      if (featRes.ok) {
        const featData = await featRes.json();
        setFeatures(featData);
      }

      // Fetch test cycles
      const cyRes = await fetch(`/api/projects/${id}/test-cycles`);
      if (cyRes.ok) {
        const cyData = await cyRes.json();
        setCycles(cyData);
      }

    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllProjectData();
  }, [id]);

  const testTrendData = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['Pass Rate', 'Total Tests'],
    },
    xAxis: {
      type: 'category',
      data: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    },
    yAxis: [
      {
        type: 'value',
        name: 'Pass Rate (%)',
        max: 100,
      },
      {
        type: 'value',
        name: 'Total Tests',
      },
    ],
    series: [
      {
        name: 'Pass Rate',
        type: 'line',
        data: [89, 91, 88, 92],
        smooth: true,
        itemStyle: { color: '#3B82F6' },
      },
      {
        name: 'Total Tests',
        type: 'bar',
        yAxisIndex: 1,
        data: [35, 42, 38, 45],
        itemStyle: { color: '#10B981' },
      },
    ],
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: FiActivity },
    { id: 'features', name: 'Features', icon: FiList },
    { id: 'cycles', name: 'Test Cycles', icon: FiPlay },
    { id: 'analytics', name: 'Analytics', icon: FiBarChart3 },
    { id: 'settings', name: 'Settings', icon: FiSettings },
  ];

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'IN_PROGRESS': return 'bg-blue-100 text-blue-800';
      case 'PLANNED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) return <div className="flex justify-center py-24"><LoadingSpinner /></div>;
  if (error || !project) return <div className="p-8 text-center bg-red-50 border border-red-200 text-red-700 rounded-lg m-4">{error || 'Project not found'}</div>;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <Link
            to="/projects"
            className="text-gray-400 hover:text-gray-600 mr-4"
          >
            <SafeIcon icon={FiArrowLeft} className="h-5 w-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            <p className="mt-1 text-sm text-gray-600">{project.description || 'No description provided.'}</p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              to={`/projects/${project.id}/features`}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50"
            >
              <SafeIcon icon={FiList} className="mr-2 h-4 w-4" />
              Manage Features
            </Link>
            <Link
              to={`/projects/${project.id}/test-cycles`}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              <SafeIcon icon={FiPlus} className="mr-2 h-4 w-4" />
              Test Cycles
            </Link>
          </div>
        </div>

        {/* Project Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <SafeIcon icon={FiCheckCircle} className="h-5 w-5 text-green-500" />
              <span className="ml-2 text-sm font-medium text-gray-900">Pass Rate</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">{project.passRate || 100}%</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <SafeIcon icon={FiUsers} className="h-5 w-5 text-blue-500" />
              <span className="ml-2 text-sm font-medium text-gray-900">Active Testers</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">{project.activeTesters || 8}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <SafeIcon icon={FiGitBranch} className="h-5 w-5 text-purple-500" />
              <span className="ml-2 text-sm font-medium text-gray-900">Repositories</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">{(project.repositories || []).length}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <SafeIcon icon={FiActivity} className="h-5 w-5 text-orange-500" />
              <span className="ml-2 text-sm font-medium text-gray-900">Environments</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">{(project.environments || []).length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <SafeIcon icon={tab.icon} className="mr-2 h-4 w-4" />
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Test Trends */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Test Trends</h3>
              <ReactECharts option={testTrendData} style={{ height: '300px' }} />
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {[
                  {
                    action: 'Test cycle completed',
                    details: 'Release v2.1.0 - 94% pass rate',
                    time: '2 hours ago',
                    icon: FiCheckCircle,
                    iconColor: 'text-green-500',
                  },
                  {
                    action: 'New feature tested',
                    details: 'Dark Mode - 75% pass rate',
                    time: '1 day ago',
                    icon: FiActivity,
                    iconColor: 'text-blue-500',
                  },
                  {
                    action: 'Issue resolved',
                    details: 'Login validation bug fixed',
                    time: '2 days ago',
                    icon: FiCheckCircle,
                    iconColor: 'text-green-500',
                  },
                ].map((activity, index) => (
                  <div key={index} className="flex items-start">
                    <SafeIcon
                      icon={activity.icon}
                      className={`h-5 w-5 ${activity.iconColor} mt-0.5`}
                    />
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.action}
                      </p>
                      <p className="text-sm text-gray-600">{activity.details}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'features' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Features Hierarchy</h3>
              <Link to={`/projects/${project.id}/features`} className="text-sm font-medium text-blue-600 hover:text-blue-500">
                Manage features
              </Link>
            </div>
            <div className="divide-y divide-gray-200">
              {features.map((feature) => (
                <div key={feature.id} className="px-6 py-4 flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-gray-900 flex items-center">
                      <SafeIcon icon={FiList} className="mr-1.5 h-4 w-4 text-blue-500" />
                      {feature.name}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">{feature.description || 'No description provided.'}</p>
                  </div>
                  <div className="text-right">
                    {feature.tags && feature.tags.length > 0 && (
                      <div className="flex space-x-1">
                        {feature.tags.map((t, i) => (
                          <span key={i} className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {features.length === 0 && (
                <div className="p-8 text-center text-gray-500 text-sm">
                  No features configured.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'cycles' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Test Cycles</h3>
              <Link to={`/projects/${project.id}/test-cycles`} className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100">
                <SafeIcon icon={FiPlus} className="mr-2 h-4 w-4" />
                New Cycle
              </Link>
            </div>
            <div className="divide-y divide-gray-200">
              {cycles.map((cy) => (
                <div key={cy.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h4 className="text-sm font-semibold text-gray-900">{cy.name}</h4>
                        <span className={`ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(cy.status)}`}>
                          {cy.status}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center text-xs text-gray-500 space-x-3">
                        {cy.version && <span>Version: {cy.version}</span>}
                        {cy.branch && <span>Branch: {cy.branch}</span>}
                        <span>Created: {new Date(cy.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/projects/${id}/test-cycles/${cy.id}/execute`}
                        className="text-blue-600 hover:text-blue-500 text-sm font-semibold flex items-center"
                      >
                        <SafeIcon icon={FiPlay} className="mr-1 h-3.5 w-3.5" />
                        Execute Board
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
              {cycles.length === 0 && (
                <div className="p-8 text-center text-gray-500 text-sm">
                  No active test cycles configured.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Test Performance Analytics</h3>
              <ReactECharts option={testTrendData} style={{ height: '400px' }} />
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Project Settings</h3>
            <p className="text-gray-600">Project settings configuration will be implemented here.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default ProjectDetail;