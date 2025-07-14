
import { Navigate, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import DashboardContent from '@/components/dashboard/DashboardContent';
import AIAssistant from '@/components/AIAssistant/AIAssistant';
import { dashboardServices } from '@/components/dashboard/DashboardServices';
import { useDashboardState } from '@/hooks/useDashboardState';
import { supabase } from '@/integrations/supabase/client';

const Dashboard = () => {
  const { user, userType } = useAuth();
  const { packageType, activeSection, setActiveSection } = useDashboardState();
  const navigate = useNavigate();

  // Quick fix: Sync Google access token from backend to Supabase
  useEffect(() => {
    if (user) {
      fetch('http://localhost:3000/auth/google/get-token', {
        method: 'GET',
        credentials: 'include',
      })
        .then(res => res.json())
        .then(async data => {
          if (data.googleAccessToken) {
            await supabase.from('social_accounts').upsert({
              user_id: user.id,
              platform: 'google',
              access_token: data.googleAccessToken,
            }, { onConflict: 'user_id,platform' });
          }
        });
    }
  }, [user]);
  
  // If not authenticated, redirect to auth page
  if (!user) {
    return <Navigate to="/auth" />;
  }

  // Redirect users based on their type
  if (userType === 'digital_expert') {
    return <Navigate to="/expert-dashboard" />;
  }
  
  if (userType === 'admin') {
    return <Navigate to="/admin-dashboard" />;
  }

  // Only SME users should access this dashboard
  if (userType && userType !== 'sme') {
    return <Navigate to="/auth" />;
  }

  return (
    <div className="flex h-screen bg-background futuristic-grid">
      {/* Sidebar */}
      <DashboardSidebar 
        services={dashboardServices} 
        packageType="enterprise" // Temporarily set to enterprise to give all users access to all features
        onSectionChange={setActiveSection}
        activeSection={activeSection}
      />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader packageType={packageType || "enterprise"} />
        
        <main className="flex-1 overflow-y-auto">
          <DashboardContent 
            activeSection={activeSection}
            packageType="enterprise" // Temporarily set to enterprise to give all users access to all features
          />
        </main>
      </div>

      {/* AI Assistant */}
      <AIAssistant />
    </div>
  );
};

export default Dashboard;
