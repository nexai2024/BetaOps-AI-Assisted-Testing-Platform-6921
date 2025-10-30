import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import ReactECharts from 'echarts-for-react';

const { 
  FiArrowLeft, FiGitBranch, FiUsers, FiActivity, FiShield,
  FiSettings, FiPlus, FiCheckCircle, FiAlertTriangle,
  FiClock, FiBarChart3, FiList, FiPlay
} = FiIcons;

const ProjectDetail = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data - in real app, this would come from API
  const project = {
    id: '1',
    name: 'TodoApp SPA',
    description: 'Simple task management application for productivity',
    repositories: ['https://github.com/company/todoapp'],
    regulatoryRegime: null,
    riskLevel: 'low',
    complianceMode: false,
    environments: ['development', 'staging', 'production'],
    activeTesters: 8,
    passRate: 92,
    lastActivity: '2 hours ago',
    status: 'active',
    createdAt: '2024-01-15',
    owner: 'john.doe@company.com',
  };

  const recentCycles = [
    {
      id: '1',
      name: 'Release v2.1.0',
      status: 'completed',
      passRate: 94,
      testsTotal: 45,
      testsPassed: 42,
      startedAt: '2024-01-20',
      completedAt: '2024-01-22',
    },
    {
      id: '2',
      name: 'Feature: Dark Mode',
      status: 'in_progress',
      passRate: 87,
      testsTotal: 23,
      testsPassed: 20,
      startedAt: '2024-01-23',
      completedAt: null,
    },
    {
      id: '3',
      name: 'Hotfix v2.0.1',
      status: 'planned',
      passRate: null,
      testsTotal: 12,
      testsPassed: 0,
      startedAt: null,
      completedAt: null,
    },
  ];

  const features = [
    { id: '1', name: 'Task Management', testCount: 15, passRate: 93 },
    { id: '2', name: 'User Authentication', testCount: 8, passRate: 100 },
    { id: '3', name: 'Dark Mode', testCount: 12, passRate: 75 },
    { id: '4', name: 'Notifications', testCount: 6, passRate: 83 },
  ];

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
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'planned': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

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
            <p className="mt-1 text-sm text-gray-600">{project.description}</p>
          </div>
          <div className="flex items-center space-x-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50"
            >
              <SafeIcon icon={FiSettings} className="mr-2 h-4 w-4" />
              Settings
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700"
            >
              <SafeIcon icon={FiPlus} className="mr-2 h-4 w-4" />
              New Test Cycle
            </motion.button>
          </div>
        </div>

        {/* Project Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <SafeIcon icon={FiCheckCircle} className="h-5 w-5 text-green-500" />
              <span className="ml-2 text-sm font-medium text-gray-900">Pass Rate</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">{project.passRate}%</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <SafeIcon icon={FiUsers} className="h-5 w-5 text-blue-500" />
              <span className="ml-2 text-sm font-medium text-gray-900">Active Testers</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">{project.activeTesters}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <SafeIcon icon={FiGitBranch} className="h-5 w-5 text-purple-500" />
              <span className="ml-2 text-sm font-medium text-gray-900">Repositories</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">{project.repositories.length}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex items-center">
              <SafeIcon icon={FiActivity} className="h-5 w-5 text-orange-500" />
              <span className="ml-2 text-sm font-medium text-gray-900">Environments</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 mt-1">{project.environments.length}</p>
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
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Features</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {features.map((feature) => (
                <div key={feature.id} className="px-6 py-4 flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900">{feature.name}</h4>
                    <p className="text-sm text-gray-600">{feature.testCount} tests</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-medium ${
                      feature.passRate >= 90 ? 'text-green-600' :
                      feature.passRate >= 70 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {feature.passRate}% pass rate
                    </div>
                    <div className="w-16 bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className={`h-2 rounded-full ${
                          feature.passRate >= 90 ? 'bg-green-600' :
                          feature.passRate >= 70 ? 'bg-yellow-600' : 'bg-red-600'
                        }`}
                        style={{ width: `${feature.passRate}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'cycles' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Test Cycles</h3>
              <button className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100">
                <SafeIcon icon={FiPlus} className="mr-2 h-4 w-4" />
                New Cycle
              </button>
            </div>
            <div className="divide-y divide-gray-200">
              {recentCycles.map((cycle) => (
                <div key={cycle.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h4 className="text-sm font-medium text-gray-900">{cycle.name}</h4>
                        <span className={`ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(cycle.status)}`}>
                          {cycle.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center text-sm text-gray-600">
                        <span>{cycle.testsPassed}/{cycle.testsTotal} tests passed</span>
                        {cycle.passRate && (
                          <span className="ml-4">
                            {cycle.passRate}% pass rate
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        {cycle.startedAt && `Started: ${cycle.startedAt}`}
                        {cycle.completedAt && ` • Completed: ${cycle.completedAt}`}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {cycle.status === 'in_progress' && (
                        <Link
                          to={`/projects/${id}/test-cycles/${cycle.id}/execute`}
                          className="text-blue-600 hover:text-blue-500 text-sm font-medium"
                        >
                          Continue Testing
                        </Link>
                      )}
                      <button className="text-gray-400 hover:text-gray-600">
                        <SafeIcon icon={FiActivity} className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  {cycle.passRate && (
                    <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          cycle.passRate >= 90 ? 'bg-green-600' :
                          cycle.passRate >= 70 ? 'bg-yellow-600' : 'bg-red-600'
                        }`}
                        style={{ width: `${cycle.passRate}%` }}
                      />
                    </div>
                  )}
                </div>
              ))}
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