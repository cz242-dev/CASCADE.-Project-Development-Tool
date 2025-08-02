import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Eye, Trash2, ArrowRight, ArrowDown, CheckCircle, AlertCircle, XCircle, Search, Filter, Download, Upload } from 'lucide-react';

const CascadeTracker = () => {
  const [items, setItems] = useState([]);
  const [activeView, setActiveView] = useState('tracker');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [healthStatus, setHealthStatus] = useState('green');

  // Cascade levels configuration
  const cascadeLevels = [
    { level: 1, name: 'User → Problem', type: 'Problem', color: 'bg-red-100 border-red-300 text-red-800' },
    { level: 2, name: 'Project → Goal', type: 'Goal', color: 'bg-orange-100 border-orange-300 text-orange-800' },
    { level: 3, name: 'ProjectData → Plan', type: 'Plan', color: 'bg-yellow-100 border-yellow-300 text-yellow-800' },
    { level: 4, name: 'Structure → Program', type: 'Program', color: 'bg-green-100 border-green-300 text-green-800' },
    { level: 5, name: 'Module → Package', type: 'Package', color: 'bg-teal-100 border-teal-300 text-teal-800' },
    { level: 6, name: 'Unit → Container', type: 'Container', color: 'bg-blue-100 border-blue-300 text-blue-800' },
    { level: 7, name: 'Service → Provision', type: 'Service', color: 'bg-indigo-100 border-indigo-300 text-indigo-800' },
    { level: 8, name: 'Epic → Collection', type: 'Epic', color: 'bg-purple-100 border-purple-300 text-purple-800' },
    { level: 9, name: 'Story → Subject', type: 'Story', color: 'bg-pink-100 border-pink-300 text-pink-800' },
    { level: 10, name: 'Function → Implementation', type: 'Function', color: 'bg-rose-100 border-rose-300 text-rose-800' },
    { level: 11, name: 'Task → Resolvent', type: 'Task', color: 'bg-red-100 border-red-300 text-red-800' },
    { level: 12, name: 'Object → Update', type: 'Object', color: 'bg-gray-100 border-gray-300 text-gray-800' },
    { level: 13, name: 'Changes → Result', type: 'Change', color: 'bg-blue-100 border-blue-300 text-blue-800' },
    { level: 14, name: 'Issue → Resolution', type: 'Issue', color: 'bg-yellow-100 border-yellow-300 text-yellow-800' },
    { level: 15, name: 'Bug → Fix', type: 'Bug', color: 'bg-red-100 border-red-300 text-red-800' }
  ];

  const statusOptions = ['Active', 'In Progress', 'Completed', 'Blocked', 'On Hold'];
  const priorityOptions = ['Critical', 'High', 'Medium', 'Low'];

  // Templates for each level
  const templates = {
    1: {
      title: 'User → Problem Template',
      fields: [
        { name: 'userProfile', label: 'User Profile (Who, When, Where)', type: 'textarea', placeholder: 'Describe the user - role, context, experience level...' },
        { name: 'problem', label: 'The Problem', type: 'textarea', placeholder: 'What exactly isn\'t working? Impact? Frequency?' },
        { name: 'successLooksLike', label: 'Success Looks Like', type: 'textarea', placeholder: 'What would the user say if this problem was completely solved?' },
        { name: 'currentWorkaround', label: 'Current Workaround', type: 'textarea', placeholder: 'How do they handle it now?' }
      ]
    },
    2: {
      title: 'Project → Goal Template',
      fields: [
        { name: 'projectGoal', label: 'Project Goal', type: 'textarea', placeholder: 'One clear sentence describing what this project will achieve' },
        { name: 'primaryMetric', label: 'Primary Success Metric', type: 'text', placeholder: 'How will we measure success?' },
        { name: 'secondaryMetric', label: 'Secondary Success Metric', type: 'text', placeholder: 'What else indicates we\'ve succeeded?' },
        { name: 'timeline', label: 'Timeline', type: 'text', placeholder: 'When should this be achieved?' },
        { name: 'notGoals', label: 'Not Goals', type: 'textarea', placeholder: 'What are we explicitly NOT trying to solve?' }
      ]
    },
    3: {
      title: 'ProjectData → Plan Template',
      fields: [
        { name: 'currentProcess', label: 'Current Process', type: 'textarea', placeholder: 'Map out exactly how things work now' },
        { name: 'painPoints', label: 'Pain Points', type: 'textarea', placeholder: 'Specific friction points discovered' },
        { name: 'dependencies', label: 'Dependencies', type: 'textarea', placeholder: 'What systems/people are involved?' },
        { name: 'constraints', label: 'Constraints', type: 'textarea', placeholder: 'What can\'t we change?' },
        { name: 'strategy', label: 'Solution Strategy', type: 'textarea', placeholder: 'High-level approach' },
        { name: 'keyComponents', label: 'Key Components', type: 'textarea', placeholder: 'What major pieces are needed?' },
        { name: 'assumptions', label: 'Assumptions', type: 'textarea', placeholder: 'What are we assuming is true?' },
        { name: 'risks', label: 'Risks', type: 'textarea', placeholder: 'What could go wrong?' }
      ]
    },
    9: {
      title: 'Story → Subject Template',
      fields: [
        { name: 'userType', label: 'As a (user type)', type: 'text', placeholder: 'marketing manager, developer, end user...' },
        { name: 'functionality', label: 'I want (functionality)', type: 'textarea', placeholder: 'What functionality or capability?' },
        { name: 'benefit', label: 'So that (benefit/value)', type: 'textarea', placeholder: 'What benefit or value does this provide?' },
        { name: 'acceptanceCriteria', label: 'Acceptance Criteria', type: 'textarea', placeholder: 'List specific, testable criteria (one per line)' },
        { name: 'subject', label: 'Subject/Actor', type: 'text', placeholder: 'Who or what is the main focus of this story?' }
      ]
    },
    14: {
      title: 'Issue → Resolution Template',
      fields: [
        { name: 'description', label: 'Issue Description', type: 'textarea', placeholder: 'What\'s wrong?' },
        { name: 'severity', label: 'Severity', type: 'select', options: ['Critical', 'High', 'Medium', 'Low'] },
        { name: 'impact', label: 'Impact', type: 'textarea', placeholder: 'Who/what is affected?' },
        { name: 'rootCause', label: 'Root Cause', type: 'textarea', placeholder: 'Why did this happen?' },
        { name: 'resolutionPlan', label: 'Resolution Plan', type: 'textarea', placeholder: 'How will we fix this?' },
        { name: 'resolutionTimeline', label: 'Resolution Timeline', type: 'text', placeholder: 'When will this be resolved?' },
        { name: 'testing', label: 'Testing Plan', type: 'textarea', placeholder: 'How will we verify the fix?' }
      ]
    }
  };

  // Generate ID based on level and sequence
  const generateId = (level, parentId = null) => {
    const levelConfig = cascadeLevels.find(l => l.level === level);
    const prefix = levelConfig.type.substring(0, 2).toUpperCase();
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const sequence = items.filter(item => item.level === level).length + 1;
    
    if (parentId && level > 1) {
      return `${prefix}-${parentId}-${sequence.toString().padStart(2, '0')}`;
    }
    return `${prefix}-${date}-${sequence.toString().padStart(3, '0')}`;
  };

  // Add new item
  const addItem = (templateData, level, parentId = null) => {
    const newItem = {
      id: generateId(level, parentId),
      level,
      parentId,
      name: templateData.name || `New ${cascadeLevels.find(l => l.level === level).type}`,
      description: templateData.description || '',
      status: 'Active',
      priority: 'Medium',
      owner: templateData.owner || '',
      createdDate: new Date().toISOString().slice(0, 10),
      updatedDate: new Date().toISOString().slice(0, 10),
      templateData: templateData,
      children: []
    };

    setItems(prev => [...prev, newItem]);
    setShowTemplateModal(false);
    setSelectedTemplate(null);
  };

  // Update item
  const updateItem = (itemId, updates) => {
    setItems(prev => prev.map(item => 
      item.id === itemId 
        ? { ...item, ...updates, updatedDate: new Date().toISOString().slice(0, 10) }
        : item
    ));
    setEditingItem(null);
  };

  // Delete item
  const deleteItem = (itemId) => {
    setItems(prev => prev.filter(item => item.id !== itemId && item.parentId !== itemId));
  };

  // Get children of an item
  const getChildren = (parentId) => {
    return items.filter(item => item.parentId === parentId);
  };

  // Get parent of an item
  const getParent = (item) => {
    return items.find(parent => parent.id === item.parentId);
  };

  // Filter items based on search and level
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.owner.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = selectedLevel === 'all' || item.level.toString() === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  // Calculate health status
  useEffect(() => {
    const totalItems = items.length;
    const completedItems = items.filter(item => item.status === 'Completed').length;
    const blockedItems = items.filter(item => item.status === 'Blocked').length;
    
    if (totalItems === 0) {
      setHealthStatus('gray');
    } else if (blockedItems > totalItems * 0.3) {
      setHealthStatus('red');
    } else if (completedItems < totalItems * 0.3) {
      setHealthStatus('yellow');
    } else {
      setHealthStatus('green');
    }
  }, [items]);

  // Template Modal Component
  const TemplateModal = () => {
    const [formData, setFormData] = useState({});

    if (!showTemplateModal || !selectedTemplate) return null;

    const template = templates[selectedTemplate.level] || {
      title: `Level ${selectedTemplate.level} Template`,
      fields: [
        { name: 'name', label: 'Name', type: 'text', placeholder: 'Enter name...' },
        { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Enter description...' },
        { name: 'owner', label: 'Owner', type: 'text', placeholder: 'Who owns this?' }
      ]
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      addItem(formData, selectedTemplate.level, selectedTemplate.parentId);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">{template.title}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {template.fields.map((field, index) => (
              <div key={index}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {field.label}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows="3"
                    placeholder={field.placeholder}
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                  />
                ) : field.type === 'select' ? (
                  <select
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                  >
                    <option value="">Select {field.label}</option>
                    {field.options?.map((option, idx) => (
                      <option key={idx} value={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={field.placeholder}
                    value={formData[field.name] || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                  />
                )}
              </div>
            ))}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => {
                  setShowTemplateModal(false);
                  setSelectedTemplate(null);
                  setFormData({});
                }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Create Item
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Health Dashboard Component
  const HealthDashboard = () => {
    const stats = {
      total: items.length,
      active: items.filter(i => i.status === 'Active').length,
      inProgress: items.filter(i => i.status === 'In Progress').length,
      completed: items.filter(i => i.status === 'Completed').length,
      blocked: items.filter(i => i.status === 'Blocked').length
    };

    const healthColor = {
      green: 'text-green-600',
      yellow: 'text-yellow-600',
      red: 'text-red-600',
      gray: 'text-gray-600'
    };

    const healthIcon = {
      green: <CheckCircle className="w-5 h-5" />,
      yellow: <AlertCircle className="w-5 h-5" />,
      red: <XCircle className="w-5 h-5" />,
      gray: <AlertCircle className="w-5 h-5" />
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className={`flex items-center ${healthColor[healthStatus]}`}>
            {healthIcon[healthStatus]}
            <span className="ml-2 font-semibold">Health: {healthStatus.toUpperCase()}</span>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          <div className="text-sm text-gray-600">Total Items</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-blue-600">{stats.active}</div>
          <div className="text-sm text-gray-600">Active</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600">{stats.inProgress}</div>
          <div className="text-sm text-gray-600">In Progress</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
          <div className="text-sm text-gray-600">Completed</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-red-600">{stats.blocked}</div>
          <div className="text-sm text-gray-600">Blocked</div>
        </div>
      </div>
    );
  };

  // Visual Flow Component
  const VisualFlow = () => {
    const levelGroups = cascadeLevels.reduce((acc, level) => {
      acc[level.level] = items.filter(item => item.level === level.level);
      return acc;
    }, {});

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Cascade Visual Flow</h2>
        {cascadeLevels.map((level, index) => (
          <div key={level.level} className="relative">
            <div className="flex items-center mb-4">
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${level.color} border-2`}>
                Level {level.level}: {level.name}
              </div>
              <button
                onClick={() => {
                  setSelectedTemplate({ level: level.level, parentId: null });
                  setShowTemplateModal(true);
                }}
                className="ml-4 p-1 text-gray-400 hover:text-gray-600"
                title={`Add ${level.type}`}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ml-6">
              {levelGroups[level.level]?.map((item) => (
                <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 truncate">{item.name}</h4>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => setEditingItem(item)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => deleteItem(item.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 mb-2">{item.id}</div>
                  <div className="flex justify-between items-center">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      item.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      item.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                      item.status === 'Blocked' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {item.status}
                    </span>
                    {item.parentId && (
                      <div className="text-xs text-gray-500">
                        ↑ {item.parentId}
                      </div>
                    )}
                  </div>
                  {getChildren(item.id).length > 0 && (
                    <div className="mt-2 text-xs text-gray-500">
                      {getChildren(item.id).length} child items ↓
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {index < cascadeLevels.length - 1 && (
              <div className="flex justify-center my-4">
                <ArrowDown className="w-6 h-6 text-gray-400" />
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Cascade Methodology Tracker</h1>
              <p className="text-gray-600">Transform chaotic development into clear, connected flow</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveView('tracker')}
                className={`px-4 py-2 rounded-md ${activeView === 'tracker' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                Tracker
              </button>
              <button
                onClick={() => setActiveView('flow')}
                className={`px-4 py-2 rounded-md ${activeView === 'flow' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                Visual Flow
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <HealthDashboard />

        {activeView === 'tracker' && (
          <>
            {/* Filters and Search */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search items..."
                      className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <select
                    className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value)}
                  >
                    <option value="all">All Levels</option>
                    {cascadeLevels.map(level => (
                      <option key={level.level} value={level.level.toString()}>
                        Level {level.level}: {level.type}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      setSelectedTemplate({ level: 1, parentId: null });
                      setShowTemplateModal(true);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </button>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Level</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parent</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Owner</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Updated</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredItems.map((item) => {
                      const levelConfig = cascadeLevels.find(l => l.level === item.level);
                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${levelConfig.color} border`}>
                              {item.level}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.id}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.parentId || '-'}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              item.status === 'Completed' ? 'bg-green-100 text-green-800' :
                              item.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                              item.status === 'Blocked' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.owner || '-'}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{item.updatedDate}</td>
                          <td className="px-4 py-3">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => setEditingItem(item)}
                                className="p-1 text-gray-400 hover:text-gray-600"
                                title="Edit"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  const nextLevel = item.level + 1;
                                  if (nextLevel <= 15) {
                                    setSelectedTemplate({ level: nextLevel, parentId: item.id });
                                    setShowTemplateModal(true);
                                  }
                                }}
                                className="p-1 text-gray-400 hover:text-blue-600"
                                title="Add Child"
                                disabled={item.level >= 15}
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => deleteItem(item.id)}