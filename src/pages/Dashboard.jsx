import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import ReactECharts from 'echarts-for-react';

const { 
  FiTrendingUp, FiAlertTriangle, FiCheckCircle, FiClock,
  FiUsers, FiGitBranch, FiActivity, FiArrowRight
} = FiIcons;

const Dashboard = () => {
  // Mock data - in real app, this would come from API
  const stats = [
    {
      name: 'Active Test Cycles',
      value: '12',
      change: '+2 from last week',
      changeType: 'positive',
      icon: FiActivity,
    },
    {
      name: 'Pass Rate',
      value: '87%',
      change: '+5% from last month',
      changeType: 'positive',
      icon: FiCheckCircle,
    },
    {
      name: 'Critical Issues',
      value: '3',
      change: '-2 from yesterday',
      changeType: 'positive',
      icon: FiAlertTriangle,
    },
    {
      name: 'Beta Testers',
      value: '24',
      change: '+8 this month',
      changeType: 'positive',
      icon: FiUsers,
    },
  ];

  const recentProjects = [
    {
      id: '1',
      name: 'TodoApp SPA',
      status: 'active',
      lastActivity: '2 hours ago',
      passRate: 92,
      riskLevel: 'low',
    },
    {
      id: '2',
      name: 'MedRecord Portal',
      status: 'active',
      lastActivity: '5 hours ago',
      passRate: 78,
      riskLevel: 'high',
    },
    {
      id: '3',
      name: 'E-commerce Dashboard',
      status: 'completed',
      lastActivity: '1 day ago',
      passRate: 95,
      riskLevel: 'medium',
    },
  ];

  const testTrendData = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['Pass Rate', 'Test Count'],
    },
    xAxis: {
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    yAxis: [
      {
        type: 'value',
        name: 'Pass Rate (%)',
        max: 100,
      },
      {
        type: 'value',
        name: 'Test Count',
      },
    ],
    series: [
      {
        name: 'Pass Rate',
        type: 'line',
        data: [85, 87, 89, 91, 88, 92, 87],
        smooth: true,
        itemStyle: { color: '#3B82F6' },
      },
      {
        name: 'Test Count',
        type: 'bar',
        yAxisIndex: 1,
        data: [45, 52, 48, 61, 55, 67, 58],
        itemStyle: { color: '#10B981' },
      },
    ],
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Welcome back! Here's what's happening with your tests.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white overflow-hidden shadow rounded-lg"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <SafeIcon
                    icon={stat.icon}
                    className="h-6 w-6 text-gray-400"
                  />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd>
                      <div className="text-lg font-medium text-gray-900">
                        {stat.value}
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <span
                  className={`font-medium ${
                    stat.changeType === 'positive'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {stat.change}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Test Trends Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white shadow rounded-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Test Trends</h3>
            <SafeIcon icon={FiTrendingUp} className="h-5 w-5 text-gray-400" />
          </div>
          <ReactECharts option={testTrendData} style={{ height: '300px' }} />
        </motion.div>

        {/* Recent Projects */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white shadow rounded-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Projects</h3>
            <Link
              to="/projects"
              className="text-blue-600 hover:text-blue-500 text-sm font-medium flex items-center"
            >
              View all
              <SafeIcon icon={FiArrowRight} className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {recentProjects.map((project) => (
              <div
                key={project.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center">
                    <h4 className="text-sm font-medium text-gray-900">
                      {project.name}
                    </h4>
                    <span
                      className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        project.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {project.status}
                    </span>
                    <span
                      className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        project.riskLevel === 'high'
                          ? 'bg-red-100 text-red-800'
                          : project.riskLevel === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {project.riskLevel} risk
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Last activity: {project.lastActivity}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {project.passRate}% pass rate
                  </div>
                  <div className="w-16 bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className={`h-2 rounded-full ${
                        project.passRate >= 90
                          ? 'bg-green-600'
                          : project.passRate >= 70
                          ? 'bg-yellow-600'
                          : 'bg-red-600'
                      }`}
                      style={{ width: `${project.passRate}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8 bg-white shadow rounded-lg"
      >
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {[
            {
              action: 'Test cycle completed',
              project: 'TodoApp SPA',
              time: '2 hours ago',
              icon: FiCheckCircle,
              iconColor: 'text-green-500',
            },
            {
              action: 'Critical issue found',
              project: 'MedRecord Portal',
              time: '4 hours ago',
              icon: FiAlertTriangle,
              iconColor: 'text-red-500',
            },
            {
              action: 'New commit detected',
              project: 'E-commerce Dashboard',
              time: '6 hours ago',
              icon: FiGitBranch,
              iconColor: 'text-blue-500',
            },
            {
              action: 'Beta tester invited',
              project: 'TodoApp SPA',
              time: '1 day ago',
              icon: FiUsers,
              iconColor: 'text-purple-500',
            },
          ].map((activity, index) => (
            <div key={index} className="px-6 py-4 flex items-center">
              <SafeIcon
                icon={activity.icon}
                className={`h-5 w-5 ${activity.iconColor}`}
              />
              <div className="ml-4 flex-1">
                <p className="text-sm text-gray-900">
                  {activity.action} in{' '}
                  <span className="font-medium">{activity.project}</span>
                </p>
                <p className="text-sm text-gray-500">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;