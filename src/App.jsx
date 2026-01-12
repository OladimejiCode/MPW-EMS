
import React from 'react';
import { Helmet } from 'react-helmet';
import { AuthProvider } from '@/context/AuthContext';
import Dashboard from '@/components/Dashboard';
import { Toaster } from '@/components/ui/toaster';

function App() {
  return (
    <AuthProvider>
      <Helmet>
        <title>MPW EMS - Event Management System</title>
        <meta name="description" content="MPW Event Management System - Schedule and Room Management" />
      </Helmet>
      
      <Dashboard />
      <Toaster />
    </AuthProvider>
  );
}

export default App;
