import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

const AuthPage = () => {
  const { isLoading, login, register, user } = useAuth();
  const [mode, setMode] = useState('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || '/dashboard';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      if (mode === 'login') {
        await login({
          email: formData.email,
          password: formData.password
        });
      } else {
        await register(formData);
      }

      navigate(from, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Authentication failed.');
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="panel p-8">
        <span className="badge border-white/15 bg-white/5 text-slate-200">Secure Access</span>
        <h1 className="mt-6 font-display text-4xl font-bold text-white">
          {user ? `Signed in as ${user.name}` : 'Login or register to unlock protected tools.'}
        </h1>
        <p className="mt-4 max-w-xl text-slate-300">
          Authentication enables live detection, user-linked reports, and role-based dashboard access for admins.
        </p>

        <div className="mt-8 space-y-4">
          {[
            'JWT-backed session persisted in local storage',
            'Role-aware routing for analytics and report review',
            'Fast switch between login and registration'
          ].map((item) => (
            <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="panel p-8">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={mode === 'login' ? 'button-primary' : 'button-secondary'}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={mode === 'register' ? 'button-primary' : 'button-secondary'}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {mode === 'register' ? (
            <input
              className="input"
              name="name"
              placeholder="Full name"
              value={formData.name}
              onChange={handleChange}
            />
          ) : null}

          <input
            className="input"
            name="email"
            placeholder="Email address"
            type="email"
            value={formData.email}
            onChange={handleChange}
          />

          <input
            className="input"
            name="password"
            placeholder="Password"
            type="password"
            value={formData.password}
            onChange={handleChange}
          />

          {mode === 'register' ? (
            <select className="input" name="role" value={formData.role} onChange={handleChange}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          ) : null}

          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <button type="submit" disabled={isLoading} className="button-primary w-full">
            {isLoading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default AuthPage;
