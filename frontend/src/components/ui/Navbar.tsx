"use client";

import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { LogOut, LayoutDashboard, User } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="border-b bg-white">
      <div className="flex h-16 items-center px-4 max-w-7xl mx-auto justify-between">
        <Link href="/" className="font-bold text-xl text-green-600">
          WhatsApp Marketplace
        </Link>
        <div className="flex items-center gap-4">
          {!user ? (
            <>
              <Link href="/login" className="text-sm font-medium hover:underline">
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
              >
                Get Started
              </Link>
            </>
          ) : (
            <>
              <span className="text-sm text-gray-600 hidden md:block">
                Welcome, {user.fullName || user.email}
              </span>
              <Link href={`/dashboard/${user.role.toLowerCase()}`} title="Dashboard">
                 <LayoutDashboard className="h-5 w-5 text-gray-600" />
              </Link>
              <button onClick={logout} title="Logout">
                <LogOut className="h-5 w-5 text-red-500" />
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
