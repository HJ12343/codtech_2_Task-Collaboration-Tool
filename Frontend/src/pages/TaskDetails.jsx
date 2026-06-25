import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';
import { ArrowLeft, Clock, Calendar, User, Edit2, Trash2, AlertCircle, MessageSquare, Send, RefreshCw } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [task, setTask] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentContent, setCommentContent] = useState('');
  
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingAssignee, setUpdatingAssignee] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchTask = async () => {
    try {
      const response = await axios.get(`${API_URL}/tasks/${id}`);
      setTask(response.data.task);
    } catch (err) {
      console.error('Error fetching task details:', err);
      setError('Failed to fetch task details. It may have been deleted.');
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const loadPageData = async () => {
      try {
        setLoading(true);

        const usersResponse = await axios.get(`${API_URL}/auth/users`);
        setUsersList(usersResponse.data.users);
        await fetchTask();
      } catch (err) {
        console.error('Error initializing details page:', err);
        setError('Error initializing workspace metadata.');
      } finally {
        setLoading(false);
      }
    };

    loadPageData();
  }, [id, token, navigate]);

  const handleStatusChange = async (newStatus) => {
    if (!task) return;
    setError('');
    setUpdatingStatus(true);
    try {
      const response = await axios.put(`${API_URL}/tasks/${id}`, { status: newStatus });
      setTask(prev => ({ ...prev, status: response.data.task.status }));
    } catch (err) {
      console.error('Error updating status:', err);
      setError(err.response?.data?.error || 'Failed to update task status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAssigneeChange = async (newAssigneeId) => {
    if (!task) return;
    setError('');
    setUpdatingAssignee(true);
    try {
      const parsedId = newAssigneeId ? parseInt(newAssigneeId) : null;
      const response = await axios.put(`${API_URL}/tasks/${id}`, { assigneeId: parsedId });
      setTask(prev => ({ ...prev, assignee: response.data.task.assignee, assigneeId: response.data.task.assigneeId }));
    } catch (err) {
      console.error('Error updating assignee:', err);
      setError(err.response?.data?.error || 'Failed to update task assignee.');
    } finally {
      setUpdatingAssignee(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentContent.trim() || !task) return;
    setError('');
    setSubmittingComment(true);

    try {
      await axios.post(`${API_URL}/tasks/${id}/comments`, { content: commentContent.trim() });
      setCommentContent('');
      await fetchTask();
    } catch (err) {
      console.error('Error posting comment:', err);
      setError('Failed to post comment. Please try again.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task? This action cannot be undone.')) {
      return;
    }
    setError('');
    setDeleting(true);

    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      navigate('/');
    } catch (err) {
      console.error('Error deleting task:', err);
      setError(err.response?.data?.error || 'Failed to delete the task.');
      setDeleting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatCommentTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getInitials = (username) => {
    if (!username) return '?';
    return username.substring(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 24px', color: 'var(--text-secondary)' }}>
        <div className="spinner" style={{ margin: '0 auto 16px' }}></div>
        <p>Loading task workspace...</p>
      </div>
    );
  }

  if (error && !task) {
    return (
      <div className="container" style={{ maxWidth: '800px', padding: '40px 24px' }}>
        <button onClick={() => navigate('/')} className="btn btn-text" style={{ marginBottom: '24px' }}>
          <ArrowLeft size={16} /> Back to dashboard
        </button>
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  const isCreator = user?.id === task.creatorId;

  return (
    <div className="container" style={{ padding: '40px 24px', animation: 'fadeIn 0.3s ease-out' }}>
      <button onClick={() => navigate('/')} className="btn btn-text" style={{ padding: '8px 12px', marginBottom: '24px' }}>
        <ArrowLeft size={16} />
        Back to Dashboard
      </button>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '24px' }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="task-detail-grid">

        <div className="task-detail-main">
          <div className="glass-card" style={{ padding: '40px', marginBottom: '32px' }}>
            <h1 style={{ fontSize: '36px', fontWeight: 800, marginBottom: '20px', lineHeight: '1.2' }}>{task.title}</h1>
            <div style={{ fontSize: '16px', lineHeight: '1.7', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', minHeight: '120px' }}>
              {task.description}
            </div>
            
            {isCreator && (
              <div className="post-actions" style={{ marginTop: '40px' }}>
                <Link to={`/edit-task/${task.id}`} className="btn btn-secondary">
                  <Edit2 size={16} />
                  Edit Task Details
                </Link>
                <button onClick={handleDelete} className="btn btn-danger" disabled={deleting}>
                  <Trash2 size={16} />
                  {deleting ? 'Deleting...' : 'Delete Task'}
                </button>
              </div>
            )}
          </div>


          <section className="comments-section">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
              <MessageSquare size={20} color="var(--primary)" />
              <h3 style={{ fontSize: '20px', fontWeight: 700 }}>Collaboration Feed ({task.comments?.length || 0})</h3>
            </div>


            <form onSubmit={handleCommentSubmit} className="comment-form glass-card" style={{ padding: '24px' }}>
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <textarea
                  className="form-input form-textarea"
                  style={{ minHeight: '90px' }}
                  placeholder="Share a status update, ask a question, or leave feedback..."
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={submittingComment}>
                  {submittingComment ? (
                    <RefreshCw size={16} className="spinner" />
                  ) : (
                    <Send size={16} />
                  )}
                  Post Comment
                </button>
              </div>
            </form>


            <div className="comment-list">
              {task.comments?.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                  No comments yet. Start the conversation!
                </div>
              ) : (
                task.comments?.map(comment => (
                  <div key={comment.id} className="comment-item glass-card">
                    <div className="avatar-circle" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
                      {getInitials(comment.author?.username)}
                    </div>
                    <div className="comment-content">
                      <div className="comment-header">
                        <span className="comment-author">@{comment.author?.username}</span>
                        <span className="comment-time">{formatCommentTime(comment.createdAt)}</span>
                      </div>
                      <div className="comment-text">{comment.content}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>


        <div className="task-detail-sidebar">
          <div className="glass-card" style={{ padding: '30px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '24px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              Task Settings
            </h3>


            <div className="meta-group" style={{ marginBottom: '24px' }}>
              <div className="meta-label">Status</div>
              <select
                className="select-input"
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={updatingStatus}
                style={{ marginTop: '8px' }}
              >
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>


            <div className="meta-group" style={{ marginBottom: '24px' }}>
              <div className="meta-label">Priority</div>
              <div style={{ marginTop: '8px' }}>
                <span className={`badge badge-${task.priority.toLowerCase()}`} style={{ fontSize: '12px', padding: '6px 12px' }}>
                  {task.priority} Priority
                </span>
              </div>
            </div>


            <div className="meta-group" style={{ marginBottom: '24px' }}>
              <div className="meta-label">Assignee</div>
              <select
                className="select-input"
                value={task.assigneeId || ''}
                onChange={(e) => handleAssigneeChange(e.target.value)}
                disabled={updatingAssignee}
                style={{ marginTop: '8px' }}
              >
                <option value="">Unassigned</option>
                {usersList.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.username}
                  </option>
                ))}
              </select>
            </div>


            <div className="meta-group" style={{ marginBottom: '24px' }}>
              <div className="meta-label">Due Date</div>
              <div className="meta-value" style={{ marginTop: '8px', color: 'var(--text-secondary)' }}>
                <Calendar size={16} />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            </div>


            <div className="meta-group" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '20px' }}>
              <div className="meta-label">Creator</div>
              <div className="meta-value" style={{ marginTop: '8px', color: 'var(--text-secondary)' }}>
                <User size={16} />
                <span>@{task.creator?.username}</span>
              </div>
              <div className="meta-value" style={{ marginTop: '6px', color: 'var(--text-muted)', fontSize: '12px' }}>
                <Clock size={12} />
                <span>Created {new Date(task.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetails;
