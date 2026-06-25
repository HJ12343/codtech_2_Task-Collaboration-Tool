import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { Send, AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const CreateTask = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [usersList, setUsersList] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);


  const formatDateForInput = (dateString) => {
    if (!dateString) return '';
    const d = new Date(dateString);
    return d.toISOString().split('T')[0];
  };

  useEffect(() => {
    const loadPageData = async () => {
      try {
        setLoading(true);

        const usersResponse = await axios.get(`${API_URL}/auth/users`);
        setUsersList(usersResponse.data.users);

        if (isEditMode) {
          const taskResponse = await axios.get(`${API_URL}/tasks/${id}`);
          const task = taskResponse.data.task;

          if (task.creatorId !== user?.id) {
            setError('Forbidden: Only the task creator can edit core details.');
            setLoading(false);
            return;
          }

          setTitle(task.title);
          setDescription(task.description);
          setPriority(task.priority);
          setAssigneeId(task.assigneeId ? task.assigneeId.toString() : '');
          setDueDate(formatDateForInput(task.dueDate));
        }
      } catch (err) {
        console.error('Error initializing page:', err);
        setError('Could not retrieve workspace information.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadPageData();
    }
  }, [id, isEditMode, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError('Title and description are required');
      return;
    }
    setError('');
    setSubmitting(true);

    const taskPayload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      assigneeId: assigneeId ? parseInt(assigneeId) : null,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
    };

    try {
      if (isEditMode) {
        await axios.put(`${API_URL}/tasks/${id}`, taskPayload);
        navigate(`/tasks/${id}`);
      } else {
        const response = await axios.post(`${API_URL}/tasks`, taskPayload);
        const createdTaskId = response.data.task.id;
        navigate(`/tasks/${createdTaskId}`);
      }
    } catch (err) {
      console.error('Submit task error:', err);
      setError(err.response?.data?.error || 'Failed to save task');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 24px', color: 'var(--text-secondary)' }}>
        <div className="spinner" style={{ margin: '0 auto 16px' }}></div>
        <p>Loading task workspace...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '800px', padding: '40px 24px', animation: 'fadeIn 0.4s ease-out' }}>
      <button onClick={() => navigate(-1)} className="btn btn-text" style={{ padding: '8px 12px', marginBottom: '24px' }}>
        <ArrowLeft size={16} />
        Back
      </button>

      <div className="glass-card" style={{ padding: '40px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
          {isEditMode ? 'Edit Task Details' : 'Create a New Task'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '32px' }}>
          {isEditMode 
            ? 'Update your task summary, adjust priority level, and edit assignee.' 
            : 'Fill in details to define a new objective, choose priority and delegate it.'}
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '24px' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}


        {error.includes('Forbidden') ? null : (
          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label" htmlFor="task-title">
                Task Title
              </label>
              <input
                id="task-title"
                type="text"
                className="form-input"
                style={{ fontSize: '16px', fontWeight: 600 }}
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-label" htmlFor="task-desc">
                Description
              </label>
              <textarea
                id="task-desc"
                className="form-input form-textarea"
                style={{ minHeight: '140px' }}
                placeholder="Add detailed task description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '32px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-priority">
                  Priority Level
                </label>
                <select
                  id="task-priority"
                  className="select-input"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-assignee">
                  Assignee
                </label>
                <select
                  id="task-assignee"
                  className="select-input"
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.username} ({u.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-duedate">
                  Due Date
                </label>
                <input
                  id="task-duedate"
                  type="date"
                  className="form-input"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <RefreshCw size={16} className="spinner" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    {isEditMode ? 'Save Changes' : 'Create Task'}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CreateTask;
