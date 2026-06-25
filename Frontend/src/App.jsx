import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Header from './components/Header.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import CreateTask from './pages/CreateTask.jsx';
import TaskDetails from './pages/TaskDetails.jsx';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="bg-blob-container">
          <div className="bg-blob blob-1"></div>
          <div className="bg-blob blob-2"></div>
          <div className="bg-blob blob-3"></div>
        </div>

        <Header />

        <main>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/create-task" element={<CreateTask />} />
            <Route path="/edit-task/:id" element={<CreateTask />} />
            <Route path="/tasks/:id" element={<TaskDetails />} />
          </Routes>
        </main>
      </Router>
    </AuthProvider>
  );
}

export default App;
