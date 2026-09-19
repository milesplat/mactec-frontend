import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from '../layouts/AuthLayout';
import useAuthStore from '../store/useAuthStore';
import api from '../lib/axios';

function Register() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [firstName, setFirstName] = useState('');
  const [otherName, setOtherName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!firstName || !lastName || !email || !password) {
      toast.error('All fields are required');
      return;
    }

    try {
      setLoading(true);

      const res = await api.post('/auth/register', {
        firstName,
        otherName,
        lastName,
        email,
        password,
      });

      const { token, user } = res.data;

      // Zustand
      setAuth(user, token);

      // localStorage
      localStorage.setItem('token', token);

      toast.success('Account created successfully');

      navigate('/complete-profile');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleRegister} className="w-full max-w-md rounded-xl bg-white p-6 shadow md:max-w-2xl">
        <h1 className="mb-6 text-center text-2xl font-medium">Create Account</h1>

        <input
          type="text"
          placeholder="First Name"
          className="mb-4 w-full rounded-2xl border border-gray-300 p-6 outline-none"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Other Name (Optional)"
          className="mb-4 w-full rounded-2xl border border-gray-300 p-6 outline-none"
          value={otherName}
          onChange={(e) => setOtherName(e.target.value)}
        />

        <input
          type="text"
          placeholder="Last Name"
          className="mb-4 w-full rounded-2xl border border-gray-300 p-6 outline-none"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          className="mb-4 w-full rounded-2xl border border-gray-300 p-6 outline-none"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="mb-5 w-full rounded-2xl border border-gray-300 p-6 outline-none"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          disabled={loading}
          className="mt-5 flex w-full items-center justify-center rounded-4xl bg-red-600 p-3 text-xl font-bold text-white"
        >
          {loading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            'Register'
          )}
        </button>

        <p className="mt-8 text-center text-xl font-medium">
          Already have an account?{' '}
          <span onClick={() => navigate('/login')} className="cursor-pointer text-red-600">
            Login
          </span>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Register;
