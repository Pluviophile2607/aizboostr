"use client";

import React, { useState } from 'react';
import api from '@/lib/api';

export default function AdminDashboard() {
  const [creditData, setCreditData] = useState({ userId: '', amount: 0, description: '' });

  const handleCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/wallets/admin/credit', {
        ...creditData,
        amount: Number(creditData.amount)
      });
      alert('Wallet credited successfully');
      setCreditData({ userId: '', amount: 0, description: '' });
    } catch (e) {
      alert('Failed to credit wallet');
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Admin Panel</h1>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-lg">
        <h2 className="text-lg font-semibold mb-4">Manual Wallet Credit</h2>
        <form onSubmit={handleCredit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium mb-1">User ID</label>
                <input 
                    className="w-full p-2 border rounded bg-gray-900 text-white border-gray-700 focus:ring-2 focus:ring-purple-500 focus:outline-none transition-colors"
                    value={creditData.userId}
                    onChange={e => setCreditData({...creditData, userId: e.target.value})}
                    required 
                />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Amount ($)</label>
                <input 
                    type="number"
                    className="w-full p-2 border rounded bg-gray-900 text-white border-gray-700 focus:ring-2 focus:ring-purple-500 focus:outline-none transition-colors"
                    value={creditData.amount}
                    onChange={e => setCreditData({...creditData, amount: Number(e.target.value)})}
                    required 
                />
            </div>
            <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <input 
                    className="w-full p-2 border rounded bg-gray-900 text-white border-gray-700 focus:ring-2 focus:ring-purple-500 focus:outline-none transition-colors"
                    value={creditData.description}
                    onChange={e => setCreditData({...creditData, description: e.target.value})}
                    required 
                />
            </div>
            <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700">
                Process Credit
            </button>
        </form>
      </div>
    </div>
  );
}
