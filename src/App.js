import React, { useState, useEffect, useContext, createContext } from 'react';

/* ============================================
   CONTEXT API - Global State Management
   ============================================ */

// Create Auth Context for managing authentication state globally
const AuthContext = createContext(null);

// Custom hook to use auth context
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Auth Provider Component
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Simulate login
  const login = (username, password) => {
    // In a real app, this would call an API
    if (username && password) {
      const userData = { username, id: Date.now() };
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('user', JSON.stringify(userData));
      return true;
    }
    return false;
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
  };

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsAuthenticated(true);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

/* ============================================
   LOGIN COMPONENT
   ============================================ */

const LoginForm = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    const success = login(username, password);
    if (!success) {
      setError('Login failed');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        padding: '48px',
        borderRadius: '16px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        width: '100%',
        maxWidth: '400px',
        animation: 'slideUp 0.5s ease-out'
      }}>
        <h1 style={{
          margin: '0 0 8px 0',
          fontSize: '32px',
          fontWeight: '700',
          color: '#1a1a1a',
          fontFamily: '"Space Grotesk", sans-serif'
        }}>Welcome Back</h1>
        
        <p style={{
          margin: '0 0 32px 0',
          color: '#666',
          fontSize: '14px'
        }}>Sign in to continue learning React</p>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#333'
            }}>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '15px',
                transition: 'all 0.3s',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontSize: '14px',
              fontWeight: '600',
              color: '#333'
            }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                fontSize: '15px',
                transition: 'all 0.3s',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => e.target.style.borderColor = '#667eea'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          {error && (
            <div style={{
              padding: '12px',
              background: '#fee',
              color: '#c33',
              borderRadius: '8px',
              marginBottom: '20px',
              fontSize: '14px'
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '14px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'transform 0.2s',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
            }}
            onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
          >
            Sign In
          </button>
        </form>

        <p style={{
          marginTop: '24px',
          textAlign: 'center',
          fontSize: '13px',
          color: '#888'
        }}>
          Tip: Use any username and password to login
        </p>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

/* ============================================
   API CONSUMPTION - Posts Component
   ============================================ */

const PostsList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  // Fetch posts from API
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await fetch(`https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=5`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch posts');
        }

        const data = await response.json();
        setPosts(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [page]); // Re-fetch when page changes

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '200px'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #e0e0e0',
          borderTop: '4px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        padding: '20px',
        background: '#fee',
        color: '#c33',
        borderRadius: '8px',
        margin: '20px 0'
      }}>
        Error: {error}
      </div>
    );
  }

  return (
    <div>
      <div style={{
        display: 'grid',
        gap: '20px',
        marginBottom: '20px'
      }}>
        {posts.map((post) => (
          <div
            key={post.id}
            style={{
              background: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              transition: 'all 0.3s',
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
            }}
          >
            <div style={{
              display: 'inline-block',
              padding: '4px 12px',
              background: '#667eea',
              color: 'white',
              borderRadius: '12px',
              fontSize: '12px',
              marginBottom: '12px'
            }}>
              Post #{post.id}
            </div>
            <h3 style={{
              margin: '0 0 12px 0',
              color: '#1a1a1a',
              fontSize: '20px',
              fontWeight: '600',
              textTransform: 'capitalize'
            }}>
              {post.title}
            </h3>
            <p style={{
              margin: 0,
              color: '#666',
              lineHeight: '1.6',
              fontSize: '15px'
            }}>
              {post.body}
            </p>
          </div>
        ))}
      </div>

      <div style={{
        display: 'flex',
        gap: '10px',
        justifyContent: 'center',
        marginTop: '30px'
      }}>
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          style={{
            padding: '10px 20px',
            background: page === 1 ? '#e0e0e0' : '#667eea',
            color: page === 1 ? '#999' : 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: page === 1 ? 'not-allowed' : 'pointer',
            fontWeight: '600'
          }}
        >
          Previous
        </button>
        <span style={{
          padding: '10px 20px',
          display: 'flex',
          alignItems: 'center',
          fontWeight: '600'
        }}>
          Page {page}
        </span>
        <button
          onClick={() => setPage(p => p + 1)}
          style={{
            padding: '10px 20px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Next
        </button>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

/* ============================================
   STATE MANAGEMENT DEMO - Counter & Todo
   ============================================ */

const StateManagementDemo = () => {
  // Simple state with useState
  const [count, setCount] = useState(0);
  
  // Complex state - Todo list
  const [todos, setTodos] = useState([
    { id: 1, text: 'Learn React basics', completed: true },
    { id: 2, text: 'Understand useState', completed: true },
    { id: 3, text: 'Practice useEffect', completed: false }
  ]);
  const [newTodo, setNewTodo] = useState('');

  // Add todo
  const addTodo = () => {
    if (newTodo.trim()) {
      setTodos([...todos, {
        id: Date.now(),
        text: newTodo,
        completed: false
      }]);
      setNewTodo('');
    }
  };

  // Toggle todo completion
  const toggleTodo = (id) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  // Delete todo
  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  return (
    <div style={{
      display: 'grid',
      gap: '30px',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))'
    }}>
      {/* Counter Example */}
      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          fontSize: '20px',
          color: '#1a1a1a'
        }}>Counter (useState)</h3>
        
        <div style={{
          textAlign: 'center',
          padding: '40px 0'
        }}>
          <div style={{
            fontSize: '60px',
            fontWeight: '700',
            color: '#667eea',
            marginBottom: '30px'
          }}>
            {count}
          </div>
          
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button
              onClick={() => setCount(count - 1)}
              style={{
                padding: '12px 24px',
                background: '#f5f5f5',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '16px'
              }}
            >
              −
            </button>
            <button
              onClick={() => setCount(0)}
              style={{
                padding: '12px 24px',
                background: '#f5f5f5',
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '14px'
              }}
            >
              Reset
            </button>
            <button
              onClick={() => setCount(count + 1)}
              style={{
                padding: '12px 24px',
                background: '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '16px'
              }}
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Todo List Example */}
      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{
          margin: '0 0 20px 0',
          fontSize: '20px',
          color: '#1a1a1a'
        }}>Todo List (Complex State)</h3>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTodo()}
            placeholder="Add a new task..."
            style={{
              flex: 1,
              padding: '12px',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              fontSize: '14px'
            }}
          />
          <button
            onClick={addTodo}
            style={{
              padding: '12px 24px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            Add
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {todos.map(todo => (
            <div
              key={todo.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px',
                background: todo.completed ? '#f0f9ff' : '#fafafa',
                borderRadius: '8px',
                border: '2px solid ' + (todo.completed ? '#bfdbfe' : '#e0e0e0')
              }}
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo.id)}
                style={{ cursor: 'pointer', width: '18px', height: '18px' }}
              />
              <span style={{
                flex: 1,
                textDecoration: todo.completed ? 'line-through' : 'none',
                color: todo.completed ? '#888' : '#333',
                fontSize: '15px'
              }}>
                {todo.text}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                style={{
                  padding: '6px 12px',
                  background: '#fee',
                  color: '#c33',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '600'
                }}
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: '20px',
          padding: '12px',
          background: '#f5f5f5',
          borderRadius: '8px',
          fontSize: '13px',
          color: '#666',
          textAlign: 'center'
        }}>
          {todos.filter(t => !t.completed).length} tasks remaining
        </div>
      </div>
    </div>
  );
};

/* ============================================
   MAIN DASHBOARD COMPONENT
   ============================================ */

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('state');

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom, #f8f9fa, #e9ecef)',
      padding: '20px'
    }}>
      {/* Header */}
      <div style={{
        background: 'white',
        padding: '20px 30px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{
            margin: '0 0 4px 0',
            fontSize: '28px',
            color: '#1a1a1a',
            fontWeight: '700'
          }}>
            React Learning Dashboard
          </h1>
          <p style={{
            margin: 0,
            color: '#666',
            fontSize: '14px'
          }}>
            Welcome back, <strong>{user?.username}</strong>!
          </p>
        </div>
        <button
          onClick={logout}
          style={{
            padding: '10px 20px',
            background: '#f5f5f5',
            border: '2px solid #e0e0e0',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '14px'
          }}
        >
          Logout
        </button>
      </div>

      {/* Tabs */}
      <div style={{
        background: 'white',
        padding: '10px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        marginBottom: '30px',
        display: 'flex',
        gap: '10px'
      }}>
        <button
          onClick={() => setActiveTab('state')}
          style={{
            flex: 1,
            padding: '14px',
            background: activeTab === 'state' ? '#667eea' : 'transparent',
            color: activeTab === 'state' ? 'white' : '#666',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '15px',
            transition: 'all 0.3s'
          }}
        >
          State Management
        </button>
        <button
          onClick={() => setActiveTab('api')}
          style={{
            flex: 1,
            padding: '14px',
            background: activeTab === 'api' ? '#667eea' : 'transparent',
            color: activeTab === 'api' ? 'white' : '#666',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '15px',
            transition: 'all 0.3s'
          }}
        >
          API Consumption
        </button>
      </div>

      {/* Content */}
      <div style={{
        background: 'white',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        {activeTab === 'state' && <StateManagementDemo />}
        {activeTab === 'api' && <PostsList />}
      </div>

      {/* Educational Notes */}
      <div style={{
        marginTop: '30px',
        padding: '24px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '12px',
        color: 'white'
      }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '18px' }}>
          📚 What You're Learning:
        </h3>
        <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
          <li><strong>State Management:</strong> Using useState for simple and complex state</li>
          <li><strong>Context API:</strong> Global state with AuthContext for authentication</li>
          <li><strong>API Calls:</strong> useEffect + fetch for data fetching and side effects</li>
          <li><strong>Event Handling:</strong> onClick, onChange, form submissions</li>
          <li><strong>Conditional Rendering:</strong> Showing different components based on state</li>
          <li><strong>Component Composition:</strong> Breaking UI into reusable components</li>
        </ul>
      </div>
    </div>
  );
};

/* ============================================
   MAIN APP COMPONENT
   ============================================ */

export default function App() {
  return (
    <AuthProvider>
      <AuthContent />
    </AuthProvider>
  );
}

// Separate component to use auth context
function AuthContent() {
  const { isAuthenticated } = useAuth();
  
  return (
    <div style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {isAuthenticated ? <Dashboard /> : <LoginForm />}
    </div>
  );
}
