"use client";

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { Upload, DollarSign, CheckCircle } from 'lucide-react';

interface Campaign {
    id: string;
    title: string;
    remainingViews: number;
    pricePerView: number;
    mediaUrl: string;
}

export default function AgentDashboard() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [commitmentId, setCommitmentId] = useState<string | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    const { data } = await api.get('/campaigns');
    setCampaigns(data);
  };

  const handleCommit = async (campaignId: string) => {
    try {
      const views = prompt('How many views can you guarantee? (FCFS)');
      if (!views) return;
      
      const { data } = await api.post(`/campaigns/${campaignId}/commit`, { amount: Number(views) });
      alert(`Success! Commitment ID: ${data.id}. You have ${data.deadlineTimestamp} to upload proof.`);
      setCommitmentId(data.id); // Auto-select for upload for convenience
      fetchCampaigns(); // Refresh remaining views
    } catch (err: any) {
      alert(err.response?.data?.message || 'Commitment failed');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !commitmentId) return;

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('commitmentId', commitmentId);

    try {
      await api.post('/uploads', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      alert('Proof uploaded! Verification in progress.');
      setUploadFile(null);
      setCommitmentId(null);
    } catch (err: any) {
        alert(err.response?.data?.message || 'Upload failed');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Agent Marketplace</h1>

      {/* Quick Upload Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Upload size={20} /> Submit Proof of Work
        </h2>
        <form onSubmit={handleUpload} className="flex flex-col md:flex-row gap-4 items-end">
             <div className="flex-1 w-full">
                <label className="text-sm font-medium mb-1 block">Commitment ID</label>
                <input 
                    className="w-full p-2 border rounded" 
                    value={commitmentId || ''} 
                    onChange={e => setCommitmentId(e.target.value)}
                    placeholder="Auto-filled after commit or paste ID"
                    required
                />
             </div>
             <div className="flex-1 w-full">
                <label className="text-sm font-medium mb-1 block">Screenshot</label>
                <input 
                    type="file"
                    className="w-full p-1.5 border rounded"
                    onChange={e => setUploadFile(e.target.files?.[0] || null)}
                    required
                />
             </div>
             <button type="submit" className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 font-medium">
                Upload
             </button>
        </form>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campaigns.map(campaign => (
          <div key={campaign.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
            <div className="h-40 bg-gray-200 relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={campaign.mediaUrl} alt={campaign.title} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/400x200?text=No+Image')} />
            </div>
            <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-bold text-lg mb-2">{campaign.title}</h3>
                <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
                    <span className="flex items-center gap-1"><CheckCircle size={14}/> {campaign.remainingViews} left</span>
                    <span className="flex items-center gap-1 font-semibold text-green-700"><DollarSign size={14}/> {campaign.pricePerView}</span>
                </div>
                <button 
                    onClick={() => handleCommit(campaign.id)}
                    className="mt-auto w-full bg-black text-white py-2 rounded-lg hover:opacity-80 transition"
                    disabled={campaign.remainingViews <= 0}
                >
                    {campaign.remainingViews > 0 ? 'Accept Job' : 'Sold Out'}
                </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
