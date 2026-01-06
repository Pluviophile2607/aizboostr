"use client";

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import api from '@/lib/api';
import Navbar from '@/components/ui/Navbar';
import { useSearchParams, useRouter } from 'next/navigation';

function RegisterForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    // Default to 'agent' for initial consistency to avoid hydration mismatch
    const [role, setRole] = useState<'business' | 'agent'>('agent');

    React.useEffect(() => {
       const roleParam = searchParams.get('role');
       if (roleParam === 'business') setRole('business');
       else if (roleParam === 'agent') setRole('agent');
    }, [searchParams]);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');
  
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      
      try {
        await api.post('/auth/register', { email, password, role, fullName });
        // Auto login or redirect to login
        router.push('/login');
      } catch (err: any) {
        setError(err.response?.data?.message || 'Registration failed');
      }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-4 p-1 bg-gray-100 rounded-lg mb-6">
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-medium rounded-md transition ${role === 'agent' ? 'bg-white shadow-sm text-green-700' : 'text-gray-500'}`}
                onClick={() => setRole('agent')}
              >
                Become an Agent
              </button>
              <button
                type="button"
                className={`flex-1 py-2 text-sm font-medium rounded-md transition ${role === 'business' ? 'bg-white shadow-sm text-blue-700' : 'text-gray-500'}`}
                onClick={() => setRole('business')}
              >
                Register Business
              </button>
            </div>

            {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
                {error}
            </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
            <button
              type="submit"
              className={`w-full py-2 text-white rounded-md font-semibold hover:opacity-90 transition ${role === 'agent' ? 'bg-green-600' : 'bg-blue-600'}`}
            >
              Register as {role === 'agent' ? 'Agent' : 'Business'}
            </button>
        </form>
    )
}

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center p-4">
        <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 text-center">Create an account</h2>
          <Suspense fallback={<div>Loading...</div>}>
            <RegisterForm />
          </Suspense>

          <p className="mt-4 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href="/login" className="text-green-600 hover:underline">
              Login here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
