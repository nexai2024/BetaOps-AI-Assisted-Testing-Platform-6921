import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as FiIcons from 'react-icons/fi';
import SafeIcon from '../common/SafeIcon';
import LoadingSpinner from '../components/LoadingSpinner';
import { apiFetch } from '../lib/api';

const {
  FiArrowLeft, FiPlus, FiMoreHorizontal, FiUser, FiCalendar, FiFileText,
  FiCheckCircle, FiAlertCircle, FiXCircle, FiPlay, FiCpu, FiUserCheck,
  FiPaperclip, FiTrash2, FiExternalLink, FiUploadCloud, FiShield, FiTag
} = FiIcons;

const COLUMNS = [
  { id: 'TODO', title: 'Todo', color: 'border-t-4 border-gray-400 text-gray-700 bg-gray-100/50' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'border-t-4 border-blue-500 text-blue-800 bg-blue-50/30' },
  { id: 'BLOCKED', title: 'Blocked', color: 'border-t-4 border-amber-500 text-amber-800 bg-amber-50/30' },
  { id: 'PASSED', title: 'Passed', color: 'border-t-4 border-green-500 text-green-800 bg-green-50/30' },
  { id: 'FAILED', title: 'Failed', color: 'border-t-4 border-red-500 text-red-800 bg-red-50/30' },
  { id: 'SKIPPED', title: 'Skipped', color: 'border-t-4 border-gray-500 text-gray-800 bg-gray-50/30' }
];

const TestExecution = () => {
  const { id: projectId, cycleId } = useParams();

  const [project, setProject] = useState(null);
  const [cycle, setCycle] = useState(null);
  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal states
  const [selectedInstance, setSelectedInstance] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalNotes, setModalNotes] = useState('');
  const [modalAssignee, setModalAssignee] = useState('');
  const [modalSigner, setModalSigner] = useState('');
  const [modalStatus, setModalStatus] = useState('');
  const [uploading, setUploading] = useState(false);
  const [localEvidence, setLocalEvidence] = useState([]);

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch project details
      const projRes = await apiFetch(`/api/projects/${projectId}`);
      if (!projRes.ok) throw new Error('Failed to load project details');
      const projData = await projRes.json();
      setProject(projData);

      // Fetch cycle details
      const cycleRes = await apiFetch(`/api/test-cycles/${cycleId}`);
      if (!cycleRes.ok) throw new Error('Failed to load test cycle details');
      const cycleData = await cycleRes.json();
      setCycle(cycleData);

      // Fetch instances
      const instRes = await apiFetch(`/api/test-cycles/${cycleId}/instances`);
      if (!instRes.ok) throw new Error('Failed to load test case instances');
      const instData = await instRes.json();
      setInstances(instData);

    } catch (err) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId, cycleId]);

  // Update instance status on Drag-and-Drop or inline selector
  const updateInstanceStatus = async (instanceId, newStatus) => {
    try {
      const response = await apiFetch(`/api/test-case-instances/${instanceId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) throw new Error('Failed to update instance status');
      const updated = await response.json();

      // Update state
      setInstances(prev => prev.map(inst => inst.id === instanceId ? { ...inst, status: updated.status, executedAt: updated.executedAt } : inst));
    } catch (err) {
      alert(err.message || 'Error updating status');
    }
  };

  // Drag-and-Drop event handlers
  const handleDragStart = (e, instanceId) => {
    e.dataTransfer.setData('text/plain', instanceId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const instanceId = e.dataTransfer.getData('text/plain');
    if (!instanceId) return;
    await updateInstanceStatus(instanceId, targetStatus);
  };

  // Open modal with specific test execution card
  const handleOpenModal = (instance) => {
    setSelectedInstance(instance);
    setModalNotes(instance.notes || '');
    setModalAssignee(instance.assigneeId || '');
    setModalSigner(instance.signedBy || '');
    setModalStatus(instance.status);

    let parsedEvidence = [];
    try {
      parsedEvidence = instance.evidence ? JSON.parse(instance.evidence) : [];
    } catch (e) {
      parsedEvidence = [];
    }
    setLocalEvidence(parsedEvidence);
    setIsModalOpen(true);
  };

  // Upload evidence (base64)
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64String = reader.result.split(',')[1];

        const response = await apiFetch('/api/attachments/upload', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type,
            base64: base64String,
            projectId,
            ownerType: 'TEST_CASE_INSTANCE',
            ownerId: selectedInstance.id
          })
        });

        if (!response.ok) throw new Error('Upload failed');
        const attachment = await response.json();

        // Add to local evidence array
        const updatedEvidence = [...localEvidence, { name: attachment.filename, url: attachment.url, id: attachment.id }];
        setLocalEvidence(updatedEvidence);
      };
    } catch (err) {
      alert('Error uploading file: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveEvidence = (index) => {
    setLocalEvidence(prev => prev.filter((_, i) => i !== index));
  };

  // Submit modal edits
  const handleModalSubmit = async (e) => {
    e.preventDefault();
    try {
      const isSigning = modalSigner.trim() !== '' && modalSigner !== (selectedInstance.signedBy || '');

      const payload = {
        status: modalStatus,
        notes: modalNotes,
        assigneeId: modalAssignee || null,
        signedBy: modalSigner || null,
        evidence: JSON.stringify(localEvidence),
        ...(isSigning && { signedAt: new Date().toISOString() })
      };

      const response = await apiFetch(`/api/test-case-instances/${selectedInstance.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Failed to save test execution updates');
      const updated = await response.json();

      // Sync instances state
      setInstances(prev => prev.map(inst => inst.id === selectedInstance.id ? {
        ...inst,
        status: updated.status,
        notes: updated.notes,
        assigneeId: updated.assigneeId,
        assignee: updated.assignee,
        evidence: updated.evidence,
        signedBy: updated.signedBy,
        signedAt: updated.signedAt,
        executedAt: updated.executedAt
      } : inst));

      setIsModalOpen(false);
      setSelectedInstance(null);
    } catch (err) {
      alert(err.message || 'Error saving changes');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PASSED': return <SafeIcon icon={FiCheckCircle} className="text-green-500 h-5 w-5" />;
      case 'FAILED': return <SafeIcon icon={FiXCircle} className="text-red-500 h-5 w-5" />;
      case 'BLOCKED': return <SafeIcon icon={FiAlertCircle} className="text-amber-500 h-5 w-5" />;
      case 'IN_PROGRESS': return <SafeIcon icon={FiPlay} className="text-blue-500 h-5 w-5" />;
      case 'SKIPPED': return <SafeIcon icon={FiXCircle} className="text-gray-500 h-5 w-5" />;
      default: return <SafeIcon icon={FiCalendar} className="text-gray-400 h-5 w-5" />;
    }
  };

  const getSourceBadge = (source) => {
    switch (source) {
      case 'AI': return <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-indigo-100 text-indigo-800"><SafeIcon icon={FiCpu} className="mr-0.5 h-3 w-3" /> AI</span>;
      default: return <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-700"><SafeIcon icon={FiUser} className="mr-0.5 h-3 w-3" /> Manual</span>;
    }
  };

  if (loading) return <div className="flex justify-center py-24"><LoadingSpinner /></div>;
  if (error) return <div className="p-8 text-center bg-red-50 border border-red-200 text-red-700 rounded-lg m-4">{error}</div>;

  return (
    <div className="px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
      {/* Breadcrumbs & Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center space-x-2 text-xs text-gray-500 mb-1">
            <Link to="/projects" className="hover:text-blue-600">Projects</Link>
            <span>/</span>
            <Link to={`/projects/${projectId}`} className="hover:text-blue-600">{project?.name || 'Project'}</Link>
            <span>/</span>
            <Link to={`/projects/${projectId}/test-cycles`} className="hover:text-blue-600">Test Cycles</Link>
            <span>/</span>
            <span className="text-gray-700 font-medium">Execution Board</span>
          </div>
          <div className="flex items-center space-x-3">
            <Link to={`/projects/${projectId}/test-cycles`} className="text-gray-500 hover:text-gray-700">
              <SafeIcon icon={FiArrowLeft} className="h-5 w-5" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">{cycle?.name}</h1>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              {cycle?.status}
            </span>
          </div>
          {/* Metadata */}
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-600">
            {cycle?.version && <span className="flex items-center"><SafeIcon icon={FiTag} className="mr-1 h-3.5 w-3.5" /> Version: {cycle.version}</span>}
            {cycle?.branch && <span className="flex items-center"><SafeIcon icon={FiArrowLeft} className="mr-1 h-3.5 w-3.5" /> Branch: {cycle.branch}</span>}
            {cycle?.commitSha && <span className="flex items-center font-mono bg-gray-100 px-1.5 py-0.5 rounded"><SafeIcon icon={FiCpu} className="mr-1 h-3 w-3" /> {cycle.commitSha.substring(0, 7)}</span>}
          </div>
        </div>

        {/* Project Compliance Badge */}
        {project?.complianceMode && (
          <div className="mt-4 md:mt-0 flex items-center bg-indigo-50 border border-indigo-100 rounded-lg p-3 text-indigo-900">
            <SafeIcon icon={FiShield} className="h-5 w-5 text-indigo-600 mr-2" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider">Compliance Active</p>
              <p className="text-[11px] text-indigo-700">Audit trial logging and electronic sign-offs required</p>
            </div>
          </div>
        )}
      </div>

      {/* Kanban Board Container */}
      <div className="flex space-x-4 overflow-x-auto pb-8 pt-2">
        {COLUMNS.map(column => {
          const colInstances = instances.filter(inst => inst.status === column.id);

          return (
            <div
              key={column.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, column.id)}
              className="flex-shrink-0 w-80 rounded-lg p-3 flex flex-col h-[75vh] min-h-[500px] bg-gray-100"
            >
              {/* Column Header */}
              <div className={`flex items-center justify-between p-2 mb-3 rounded shadow-xs bg-white ${column.color}`}>
                <span className="font-bold text-sm tracking-wide">{column.title}</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-white text-gray-700 border border-gray-200">
                  {colInstances.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {colInstances.map(inst => {
                  let parsedContent = {};
                  try {
                    parsedContent = inst.testArtifact.content ? JSON.parse(inst.testArtifact.content) : {};
                  } catch (e) {
                    parsedContent = {};
                  }

                  const subtitle = parsedContent.story || parsedContent.expectedResult || 'No summary available';

                  return (
                    <motion.div
                      key={inst.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, inst.id)}
                      onClick={() => handleOpenModal(inst)}
                      whileHover={{ y: -2 }}
                      className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all cursor-pointer select-none group relative"
                    >
                      {/* Top labels */}
                      <div className="flex justify-between items-start mb-2">
                        {getSourceBadge(inst.testArtifact.source)}
                        <span className="text-[10px] text-gray-400 font-medium">
                          {inst.environment || 'staging'}
                        </span>
                      </div>

                      {/* Title */}
                      <h4 className="font-semibold text-gray-900 text-sm group-hover:text-blue-600 transition-colors line-clamp-1 mb-1">
                        {inst.testArtifact.title}
                      </h4>

                      {/* Subtitle / summary */}
                      <p className="text-xs text-gray-500 line-clamp-2 mb-3">
                        {subtitle}
                      </p>

                      {/* Card Footer */}
                      <div className="flex items-center justify-between border-t border-gray-100 pt-3 mt-2 text-xs">
                        <div className="flex items-center text-gray-400 space-x-2">
                          {inst.notes && <SafeIcon icon={FiFileText} className="h-3.5 w-3.5 text-gray-500" title="Has notes" />}
                          {inst.evidence && <SafeIcon icon={FiPaperclip} className="h-3.5 w-3.5 text-gray-500" title="Has attachments" />}
                          {inst.signedBy && <SafeIcon icon={FiUserCheck} className="h-3.5 w-3.5 text-indigo-500" title="Signed off" />}
                        </div>

                        {/* Assignee Avatar/Initials */}
                        <div className="flex items-center space-x-1">
                          {inst.assignee ? (
                            <div className="flex items-center">
                              <span className="text-[10px] text-gray-500 mr-1.5 font-medium">{inst.assignee.name.split(' ')[0]}</span>
                              <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center text-[10px] font-bold" title={inst.assignee.name}>
                                {inst.assignee.avatar ? (
                                  <img src={inst.assignee.avatar} alt={inst.assignee.name} className="h-full w-full rounded-full object-cover" />
                                ) : (
                                  inst.assignee.name.substring(0, 2).toUpperCase()
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="h-6 w-6 rounded-full border border-dashed border-gray-300 text-gray-400 flex items-center justify-center" title="Unassigned">
                              <SafeIcon icon={FiUser} className="h-3 w-3" />
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {colInstances.length === 0 && (
                  <div className="text-center py-8 text-xs text-gray-400 border border-dashed border-gray-300 rounded-lg bg-gray-50/50">
                    Drag tests here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Execution Detail Modal */}
      <AnimatePresence>
        {isModalOpen && selectedInstance && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black/50" onClick={() => setIsModalOpen(false)} />

            {/* Modal Box */}
            <div className="flex min-h-screen items-center justify-center p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 overflow-hidden max-h-[90vh] flex flex-col"
              >
                {/* Close Button */}
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                >
                  <SafeIcon icon={FiXCircle} className="h-6 w-6" />
                </button>

                {/* Header */}
                <div className="mb-4 border-b border-gray-100 pb-3">
                  <div className="flex items-center space-x-2 mb-1 text-xs">
                    {getSourceBadge(selectedInstance.testArtifact.source)}
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-500 font-bold uppercase tracking-wider">{selectedInstance.testArtifact.type}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 pr-8">
                    {selectedInstance.testArtifact.title}
                  </h3>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto space-y-6 pr-1 pb-4">
                  {/* Test Details / Steps / Story */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
                      Test Definition
                    </h4>
                    {(() => {
                      let parsedContent = {};
                      try {
                        parsedContent = selectedInstance.testArtifact.content ? JSON.parse(selectedInstance.testArtifact.content) : {};
                      } catch (e) {
                        parsedContent = {};
                      }

                      if (parsedContent.story) {
                        return (
                          <div className="text-sm text-gray-700">
                            <p className="italic font-medium">"{parsedContent.story}"</p>
                            {parsedContent.acceptanceCriteria && (
                              <div className="mt-3">
                                <p className="font-semibold text-xs text-gray-500 uppercase tracking-wide mb-1">Acceptance Criteria</p>
                                <ul className="list-disc pl-5 space-y-1">
                                  {parsedContent.acceptanceCriteria.map((ac, i) => <li key={i}>{ac}</li>)}
                                </ul>
                              </div>
                            )}
                          </div>
                        );
                      }

                      if (parsedContent.steps) {
                        return (
                          <div className="text-sm text-gray-700">
                            <p className="font-semibold text-xs text-gray-500 uppercase tracking-wide mb-1.5">Steps To Reproduce</p>
                            <ol className="list-decimal pl-5 space-y-1 mb-3">
                              {parsedContent.steps.map((step, i) => <li key={i}>{step}</li>)}
                            </ol>
                            {parsedContent.expectedResult && (
                              <div className="bg-green-50/50 p-2.5 rounded border border-green-100 text-xs">
                                <span className="font-bold text-green-800">Expected Result: </span>
                                <span className="text-green-900">{parsedContent.expectedResult}</span>
                              </div>
                            )}
                          </div>
                        );
                      }

                      return <p className="text-sm text-gray-500">No structured definition available.</p>;
                    })()}
                  </div>

                  {/* Execution Form */}
                  <form onSubmit={handleModalSubmit} className="space-y-4">
                    {/* Status & Assignee Selector */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                          Execution Status
                        </label>
                        <select
                          value={modalStatus}
                          onChange={(e) => setModalStatus(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="TODO">Todo</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="BLOCKED">Blocked</option>
                          <option value="PASSED">Passed</option>
                          <option value="FAILED">Failed</option>
                          <option value="SKIPPED">Skipped</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                          Assignee
                        </label>
                        <select
                          value={modalAssignee}
                          onChange={(e) => setModalAssignee(e.target.value)}
                          className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Unassigned</option>
                          {project?.owner && <option value={project.owner.id}>{project.owner.name} (Owner)</option>}
                          {project?.members?.map(m => (
                            <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                        Execution Notes
                      </label>
                      <textarea
                        value={modalNotes}
                        onChange={(e) => setModalNotes(e.target.value)}
                        placeholder="Add details, reproduction steps, console errors, logs..."
                        rows={3}
                        className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    {/* Evidence Attachment Uploads */}
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                        Evidence Attachments
                      </label>

                      {/* Upload zone */}
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:bg-gray-50 transition-colors relative cursor-pointer">
                        <input
                          type="file"
                          onChange={handleFileUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="flex flex-col items-center">
                          <SafeIcon icon={FiUploadCloud} className="h-8 w-8 text-gray-400 mb-1" />
                          <span className="text-xs font-semibold text-blue-600 hover:underline">Click to upload file evidence</span>
                          <span className="text-[10px] text-gray-400 mt-0.5">Images, PDFs, logs up to 10MB</span>
                        </div>
                      </div>

                      {/* Evidence List */}
                      {localEvidence.length > 0 && (
                        <div className="mt-3 space-y-1.5">
                          {localEvidence.map((file, i) => (
                            <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg border border-gray-200 text-xs">
                              <span className="flex items-center text-gray-700 font-medium">
                                <SafeIcon icon={FiPaperclip} className="mr-1.5 h-3.5 w-3.5 text-gray-400" />
                                {file.name}
                              </span>
                              <div className="flex items-center space-x-2">
                                <a
                                  href={file.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1 text-gray-400 hover:text-blue-600"
                                >
                                  <SafeIcon icon={FiExternalLink} className="h-3.5 w-3.5" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveEvidence(i)}
                                  className="p-1 text-gray-400 hover:text-red-600"
                                >
                                  <SafeIcon icon={FiTrash2} className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Electronic Sign-off (Dual-factor required in compliance Mode) */}
                    <div className="border-t border-gray-100 pt-4 mt-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <SafeIcon icon={FiShield} className="h-4 w-4 text-indigo-600" />
                        <h5 className="text-xs font-bold uppercase tracking-wide text-gray-500">
                          Electronic Signature Sign-off
                        </h5>
                      </div>

                      <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                        <p className="text-[11px] text-indigo-800 mb-2">
                          By signing, you attest that this test case was executed in full and all uploaded evidence is accurate and tamper-free.
                        </p>
                        <div className="relative">
                          <SafeIcon icon={FiUserCheck} className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-indigo-400" />
                          <input
                            type="text"
                            value={modalSigner}
                            onChange={(e) => setModalSigner(e.target.value)}
                            placeholder="Type your full name to sign electronically"
                            className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white"
                          />
                        </div>
                        {selectedInstance.signedAt && (
                          <p className="text-[10px] text-gray-400 mt-1.5">
                            Last signed by {selectedInstance.signedBy} on {new Date(selectedInstance.signedAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={uploading}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm"
                      >
                        Save & Update
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TestExecution;
