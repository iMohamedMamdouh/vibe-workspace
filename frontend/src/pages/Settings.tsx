import React, { useState, useEffect } from 'react';
import { Save, DollarSign, Percent, Building, Lock } from 'lucide-react';
import { Settings as SettingsType } from '../types';
import { settingsAPI, authAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const Settings: React.FC = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<SettingsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await settingsAPI.get();
      setSettings(data);
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    try {
      setSaving(true);
      await settingsAPI.update(settings);
      toast.success('Settings updated successfully');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    try {
      await authAPI.changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Password changed successfully');
      setShowPasswordModal(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    }
  };

  const updateSetting = (field: keyof SettingsType, value: any) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brown-700"></div>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="text-center py-12">
        <p className="text-brown-600">Failed to load settings</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-brown-800">Settings</h1>
        <p className="text-brown-600 mt-2">Configure workspace settings and preferences</p>
      </div>

      {/* Workspace Settings */}
      <div className="card">
        <h2 className="text-xl font-semibold text-brown-800 mb-6 flex items-center">
          <Building className="w-6 h-6 mr-2" />
          Workspace Configuration
        </h2>
        
        <form onSubmit={handleSettingsSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-brown-700 mb-2">
              Workspace Name
            </label>
            <input
              type="text"
              value={settings.workspaceName}
              onChange={(e) => updateSetting('workspaceName', e.target.value)}
              className="input-field max-w-md"
              placeholder="Enter workspace name"
            />
            <p className="text-xs text-brown-500 mt-1">
              This name will appear in reports and documents
            </p>
          </div>

          {/* Hourly Pricing Configuration */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-brown-800 mb-4 flex items-center">
              <DollarSign className="w-5 h-5 mr-2" />
              Hourly Pricing Structure
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  First Hour Price (LE)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={settings.firstHourPrice}
                  onChange={(e) => updateSetting('firstHourPrice', parseFloat(e.target.value))}
                  className="input-field"
                  placeholder="0.00"
                />
                <p className="text-xs text-brown-500 mt-1">
                  Price for the first hour of study
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Second Hour Price (LE)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={settings.secondHourPrice}
                  onChange={(e) => updateSetting('secondHourPrice', parseFloat(e.target.value))}
                  className="input-field"
                  placeholder="0.00"
                />
                <p className="text-xs text-brown-500 mt-1">
                  Price for the second hour of study
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Subsequent Hours Price (LE)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={settings.subsequentHourPrice}
                  onChange={(e) => updateSetting('subsequentHourPrice', parseFloat(e.target.value))}
                  className="input-field"
                  placeholder="0.00"
                />
                <p className="text-xs text-brown-500 mt-1">
                  Price for 3rd hour and beyond
                </p>
              </div>
            </div>
            
            {/* Pricing Rules Info */}
            <div className="mt-4 p-4 bg-beige-50 rounded-xl">
              <h4 className="font-medium text-brown-800 mb-2">Pricing Rules:</h4>
              <ul className="text-sm text-brown-600 space-y-1">
                <li>• <strong>0-10 minutes</strong> after each full hour: No additional charge</li>
                <li>• <strong>10-35 minutes</strong> after each full hour: Half price of next hour</li>
                <li>• <strong>More than 35 minutes</strong> after each full hour: Full price of next hour</li>
              </ul>
            </div>
          </div>

          <div className="max-w-md">
            <div>
              <label className="block text-sm font-medium text-brown-700 mb-2 flex items-center">
                <Percent className="w-4 h-4 mr-1" />
                Tax Percentage (%)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={settings.taxPercentage}
                onChange={(e) => updateSetting('taxPercentage', parseFloat(e.target.value))}
                className="input-field"
                placeholder="0.00"
              />
              <p className="text-xs text-brown-500 mt-1">
                Tax or service charge percentage (optional)
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-beige-200">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center disabled:opacity-50"
            >
              <Save className="w-5 h-5 mr-2" />
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

      {/* Account Settings */}
      <div className="card">
        <h2 className="text-xl font-semibold text-brown-800 mb-6 flex items-center">
          <Lock className="w-6 h-6 mr-2" />
          Account Security
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-beige-50 rounded-xl">
            <div>
              <h3 className="font-medium text-brown-800">Current User</h3>
              <p className="text-sm text-brown-600">
                {user?.username} ({user?.role})
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-beige-50 rounded-xl">
            <div>
              <h3 className="font-medium text-brown-800">Password</h3>
              <p className="text-sm text-brown-600">
                Change your account password
              </p>
            </div>
            <button
              onClick={() => setShowPasswordModal(true)}
              className="btn-secondary"
            >
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="card">
        <h2 className="text-xl font-semibold text-brown-800 mb-6">System Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-beige-50 rounded-xl">
            <h3 className="font-medium text-brown-800">Last Settings Update</h3>
            <p className="text-sm text-brown-600">
              {new Date(settings.lastUpdated).toLocaleString()}
            </p>
          </div>
          
          <div className="p-4 bg-beige-50 rounded-xl">
            <h3 className="font-medium text-brown-800">System Version</h3>
            <p className="text-sm text-brown-600">Vibe Workspace v1.0.0</p>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-brown-800 mb-4">Change Password</h2>
            
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="input-field"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="input-field"
                  placeholder="Enter new password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="input-field"
                  placeholder="Confirm new password"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 btn-primary">
                  Change Password
                </button>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
