"use client";

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { Plus, DollarSign, Users } from 'lucide-react';

interface Campaign {
    id: string;
    title: string;
    totalViews: number;
    remainingViews: number;
    pricePerView: number;
    status: string;
    businessId: string;
}

export default function BusinessDashboard() {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({ title: '', mediaUrl: '', totalViews: 0, pricePerView: 0 });

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const { data } = await api.get('/campaigns'); // Ideally filter by businessId=me
      // Client side filter for MVP
      setCampaigns(data.filter((c: Campaign) => c.businessId === user?.id));
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/campaigns', {
        ...formData,
        totalViews: Number(formData.totalViews),
        pricePerView: Number(formData.pricePerView)
      });
      setShowCreate(false);
      fetchCampaigns();
      setFormData({ title: '', mediaUrl: '', totalViews: 0, pricePerView: 0 });
    } catch (e) {
      alert('Failed to create campaign');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Business Dashboard</h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} /> New Campaign
        </button>
      </div>

      {showCreate && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
          <h2 className="text-lg font-semibold mb-4">Create New Campaign</h2>
          <form onSubmit={handleCreate} className="grid md:grid-cols-2 gap-4">
            <input
              placeholder="Campaign Title"
              className="p-2 border rounded"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              required
            />
            <input
              placeholder="Media URL (Image Link)"
              className="p-2 border rounded"
              value={formData.mediaUrl}
              onChange={e => setFormData({ ...formData, mediaUrl: e.target.value })}
              required
            />
            <input
              placeholder="Total Views (e.g. 1000)"
              type="number"
              className="p-2 border rounded"
              value={formData.totalViews}
              onChange={e => setFormData({ ...formData, totalViews: Number(e.target.value) })}
              required
            />
            <input
              placeholder="Price Per View ($)"
              type="number"
              step="0.01"
              className="p-2 border rounded"
              value={formData.pricePerView}
              onChange={e => setFormData({ ...formData, pricePerView: Number(e.target.value) })}
              required
            />
            <button type="submit" className="md:col-span-2 bg-green-600 text-white py-2 rounded font-medium hover:bg-green-700">
              Launch Campaign
            </button>
          </form>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campaigns.map(campaign => (
          <div key={campaign.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <h3 className="font-bold text-lg">{campaign.title}</h3>
              <span className={`px-2 py-1 rounded text-xs font-semibold ${campaign.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                {campaign.status.toUpperCase()}
              </span>
            </div>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Users size={16} />
                <span>{campaign.remainingViews} / {campaign.totalViews} views remaining</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign size={16} />
                <span>${campaign.pricePerView} per view</span>
              </div>
            </div>
            {/* Future: Show stats like commitments count */}
          </div>
        ))}
        {campaigns.length === 0 && (
          <div className="col-span-full text-center py-10 text-gray-500">
            No active campaigns. Create one to get started!
          </div>
        )}
      </div>
    </div>
  );
}
