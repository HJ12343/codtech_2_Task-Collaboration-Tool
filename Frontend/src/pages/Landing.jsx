import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { Plus, Search, Filter, Calendar, MessageSquare, User, AlertCircle, CheckSquare, ListTodo, Activity, CheckCircle } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const Landing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchTasks = async () => {
      try {
        const response = await axios.get(`${API_URL}/tasks`);
        setTasks(response.data.tasks);
      } catch (err) {
        console.error('Error fetching tasks:', err);
        setError('Could not load tasks. Please ensure the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [user]);

  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getInitials = (username) => {
    if (!username) return '?';
    return username.substring(0, 2).toUpperCase();
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const columns = [
    { id: 'TODO', title: 'To Do', icon: <ListTodo size={18} />, className: 'board-column-todo' },
    { id: 'IN_PROGRESS', title: 'In Progress', icon: <Activity size={18} />, className: 'board-column-progress' },
    { id: 'COMPLETED', title: 'Completed', icon: <CheckCircle size={18} />, className: 'board-column-completed' }
  ];

  if (!user) {
    return (
      <div className="container" style={{ animation: 'fadeIn 0.5s ease-out' }}>
        <section className="hero">
          <h1 className="hero-title">
            Collaborate on Tasks. <span>Without Friction.</span>
          </h1>
          <p className="hero-subtitle">
            A beautiful, lightweight task collaboration workspace. Organize, prioritize, and assign tasks with your team in real-time.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/register" className="btn btn-primary">
              Get Started for Free
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Sign In
            </Link>
          </div>
        </section>

        <section style={{ padding: '40px 0 80px', display: 'flex', justifyContent: 'center' }}>
          <div className="glass-card" style={{ padding: '40px', maxWidth: '600px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '12px', color: 'var(--text-primary)' }}>
              Core Workspace Features
            </h3>
            <ul style={{ textAlign: 'left', margin: '20px auto', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li>✓ Interactive Kanban Board workflow categorization</li>
              <li>✓ Real-time comments feed for tasks</li>
              <li>✓ Task delegation & assignment to collaborators</li>
              <li>✓ Priority-based color tagging & due date management</li>
            </ul>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 24px', animation: 'fadeIn 0.3s ease-out' }}>
      <header style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800 }}>Workspace Board</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your personal and collaborative team tasks.</p>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <Link to="/create-task" className="btn btn-primary">
            <Plus size={16} /> New Task
          </Link>
        </div>
      </header>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="board-filters glass-card" style={{ padding: '16px 20px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', flex: 1, gap: '12px', flexWrap: 'wrap', width: '100%' }}>
          <div className="board-search" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '44px' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={16} color="var(--text-secondary)" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="select-input"
              style={{ minWidth: '150px', padding: '10px 36px 10px 16px', fontSize: '14px' }}
            >
              <option value="ALL">All Priorities</option>
              <option value="LOW">Low Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="HIGH">High Priority</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '100px 0' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }}></div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading your task workspace...</p>
        </div>
      ) : (
        <div className="board-grid">
          {columns.map(column => {
            const columnTasks = filteredTasks.filter(t => t.status === column.id);
            return (
              <div key={column.id} className={`board-column ${column.className}`}>
                <div className="board-column-header">
                  <div className="board-column-title">
                    {column.icon}
                    <span>{column.title}</span>
                  </div>
                  <span className="column-count">{columnTasks.length}</span>
                </div>

                <div className="board-tasks-list">
                  {columnTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '32px 16px', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', fontSize: '13px' }}>
                      No tasks
                    </div>
                  ) : (
                    columnTasks.map(task => (
                      <div 
                        key={task.id} 
                        className="glass-card task-card"
                        onClick={() => navigate(`/tasks/${task.id}`)}
                        style={{ animation: 'slideIn 0.3s ease-out' }}
                      >
                        <div className="task-card-header">
                          <span className={`badge badge-${task.priority.toLowerCase()}`}>
                            {task.priority}
                          </span>
                        </div>
                        
                        <h4 className="task-card-title">{task.title}</h4>
                        <p className="task-card-desc">{task.description}</p>
                        
                        <div className="task-card-footer">
                          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            {task.dueDate && (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: new Date(task.dueDate) < new Date() && task.status !== 'COMPLETED' ? 'var(--error)' : 'inherit' }}>
                                <Calendar size={12} />
                                {formatDate(task.dueDate)}
                              </span>
                            )}
                            {task._count?.comments > 0 && (
                              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <MessageSquare size={12} />
                                {task._count.comments}
                              </span>
                            )}
                          </div>
                          
                          <div className="task-card-user">
                            {task.assignee ? (
                              <div className="avatar-circle" title={`Assigned to ${task.assignee.username}`}>
                                {getInitials(task.assignee.username)}
                              </div>
                            ) : (
                              <div className="avatar-circle" style={{ background: '#f1f5f9', color: 'var(--text-muted)' }} title="Unassigned">
                                <User size={10} />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Landing;
