import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Users,
  Clock,
  Coffee,
  BarChart3,
  Settings,
  LogOut,
  Receipt,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar: React.FC = () => {
  const { logout, user } = useAuth();

  const allNavItems = [
    { to: '/', icon: Home, label: 'Dashboard', adminOnly: true },
    { to: '/students', icon: Users, label: 'Students', adminOnly: false },
    { to: '/sessions', icon: Clock, label: 'Sessions', adminOnly: false },
    { to: '/coffee-corner', icon: Coffee, label: 'Coffee Corner', adminOnly: false },
    { to: '/expenses', icon: Receipt, label: 'Expenses', adminOnly: true },
    { to: '/reports', icon: BarChart3, label: 'Reports', adminOnly: true },
    { to: '/settings', icon: Settings, label: 'Settings', adminOnly: true },
  ];

  const navItems = allNavItems.filter(item => 
    !item.adminOnly || user?.role === 'Admin'
  );

  return (
    <div className="bg-brown-800 text-white w-64 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-brown-700">
        <h1 className="text-2xl font-bold text-beige-100">Vibe Workspace</h1>
        <p className="text-brown-300 text-sm mt-1">Management System</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 rounded-xl transition-colors duration-200 ${
                    isActive
                      ? 'bg-brown-700 text-beige-100'
                      : 'text-brown-200 hover:bg-brown-700 hover:text-beige-100'
                  }`
                }
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-brown-700">
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-3 text-brown-200 hover:bg-brown-700 hover:text-beige-100 rounded-xl transition-colors duration-200"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
