import React, { useState, useRef, useEffect } from 'react';
import type { User } from '../types';
import { View } from '../types';

interface HeaderProps {
  onViewChange: (view: View) => void;
  currentUser: User;
}

const LogoIcon: React.FC = () => (
  <svg className="h-8 w-auto text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({ onViewChange, currentUser }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-brand-primary shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <button onClick={() => onViewChange(View.Dashboard)} className="flex-shrink-0 flex items-center gap-2">
              <LogoIcon />
              <span className="text-white text-2xl font-bold">HireX</span>
            </button>
            <nav className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                <button
                  onClick={() => onViewChange(View.Dashboard)}
                  className="text-gray-300 hover:bg-brand-secondary hover:text-white px-3 py-2 rounded-md text-sm font-medium transition"
                >
                  Dashboard
                </button>
              </div>
            </nav>
          </div>
          <div className="relative" ref={dropdownRef}>
            <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-2 p-2 rounded-full hover:bg-brand-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-brand-primary focus:ring-white">
              <img className="h-8 w-8 rounded-full" src={currentUser.avatarUrl} alt="User avatar" />
              <span className="text-white font-medium hidden sm:block">{currentUser.name}</span>
                 <svg className={`h-5 w-5 text-white transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>
            {dropdownOpen && (
              <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 z-50">
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); onViewChange(View.Profile); setDropdownOpen(false); }}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Your Profile
                </a>
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); setDropdownOpen(false); alert('Signing out!'); }}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  Sign out
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
