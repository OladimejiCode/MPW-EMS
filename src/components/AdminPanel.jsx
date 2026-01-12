
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, UserPlus, Key } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

function AdminPanel({ onClose }) {
  const { adminAccounts, addAdmin, deleteAdmin, changePassword, currentUser } = useAuth();
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Ensure adminAccounts is always an array to prevent mapping errors
  const safeAdminAccounts = Array.isArray(adminAccounts) ? adminAccounts : [];

  const handleAddAdmin = (e) => {
    e.preventDefault();
    const result = addAdmin(newEmail, newPassword);
    
    if (result.success) {
      toast({
        title: "Admin Added",
        description: `${newEmail} has been added as an admin.`,
      });
      setNewEmail('');
      setNewPassword('');
      setShowAddForm(false);
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  const handleDeleteAdmin = (email) => {
    if (window.confirm(`Are you sure you want to delete ${email}?`)) {
      const result = deleteAdmin(email);
      
      if (result.success) {
        toast({
          title: "Admin Deleted",
          description: `${email} has been removed.`,
        });
      } else {
        toast({
          title: "Error",
          description: result.error,
          variant: "destructive",
        });
      }
    }
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    
    if (newUserPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords do not match",
        variant: "destructive",
      });
      return;
    }

    const result = changePassword(currentUser.email, oldPassword, newUserPassword);
    
    if (result.success) {
      toast({
        title: "Password Changed",
        description: "Your password has been updated successfully.",
      });
      setOldPassword('');
      setNewUserPassword('');
      setConfirmPassword('');
      setShowPasswordForm(false);
    } else {
      toast({
        title: "Error",
        description: result.error,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
      ></motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: -20 }}
        className="relative bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 w-full max-w-3xl max-h-[80vh] overflow-y-auto shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800/50 hover:bg-slate-700/50 transition-colors"
        >
          <X className="w-5 h-5 text-slate-400" />
        </button>

        <div className="mb-6">
          <h2 className="text-3xl font-bold text-white mb-2">Admin Panel</h2>
          <p className="text-slate-400">Manage administrator accounts</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex gap-3">
            <Button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
            >
              <UserPlus className="w-4 h-4" />
              Add New Admin
            </Button>
            <Button
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
            >
              <Key className="w-4 h-4" />
              Change My Password
            </Button>
          </div>

          <AnimatePresence>
            {showAddForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddAdmin}
                className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4 space-y-3 overflow-hidden"
              >
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Temporary password"
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                  Add Admin
                </Button>
              </motion.form>
            )}

            {showPasswordForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleChangePassword}
                className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4 space-y-3 overflow-hidden"
              >
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Current password"
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
                <input
                  type="password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="New password"
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
                <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
                  Update Password
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-white mb-3">Current Administrators</h3>
          {safeAdminAccounts.length > 0 ? (
            safeAdminAccounts.map((admin) => (
              <motion.div
                key={admin.email}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4 flex items-center justify-between hover:bg-slate-800/50 transition-all"
              >
                <div>
                  <p className="text-white font-medium">{admin.email}</p>
                  <p className="text-sm text-slate-400">
                    {admin.hasChangedPassword ? 'Password changed' : 'Using default password'}
                  </p>
                </div>
                {currentUser && currentUser.email !== admin.email && (
                  <Button
                    onClick={() => handleDeleteAdmin(admin.email)}
                    variant="ghost"
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </motion.div>
            ))
          ) : (
            <p className="text-slate-500 italic">No admin accounts found.</p>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default AdminPanel;
