"use client";

import Link from 'next/link';
import { ArrowRight, CheckCircle, Shield, TrendingUp } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      
      <main>
        {/* Hero Section */}
        <section className="py-20 px-6 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
            Monetize Your <span className="text-green-600">WhatsApp Status</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Connect directly with top brands. Post their ads on your status, upload proof, and get paid instantly.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/register?role=agent"
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition flex items-center gap-2"
            >
              Start Earning <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register?role=business"
              className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
            >
              For Businesses
            </Link>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl bg-gray-50 border border-gray-100">
              <TrendingUp className="w-10 h-10 text-green-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">High Engagement</h3>
              <p className="text-gray-600">
                Leverage the personal connection of WhatsApp. Get higher view-through rates than traditional social ads.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-gray-50 border border-gray-100">
              <Shield className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">Trusted Verification</h3>
              <p className="text-gray-600">
                Our AI-powered verification engine ensures every view is real. Screenshots are analyzed for timestamps and view counts.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-gray-50 border border-gray-100">
              <CheckCircle className="w-10 h-10 text-purple-600 mb-4" />
              <h3 className="text-xl font-bold mb-2">Instant Payouts</h3>
              <p className="text-gray-600">
                Agents get paid directly to their wallet once proof is verified. Businesses only pay for confirmed reach.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
