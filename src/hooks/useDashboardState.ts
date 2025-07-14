
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export const useDashboardState = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [packageType, setPackageType] = useState<string>('enterprise'); // Temporarily set to enterprise for all users
  const [activeSection, setActiveSection] = useState<string>('dashboard');
  const [userType, setUserType] = useState<string | null>(null);
  
  useEffect(() => {
    if (user) {
      checkUserTypeAndRedirect();
      // Temporarily commenting out subscription checking - all users get enterprise access
      // checkSubscription();
    }
    
    // Get package information from location state - temporarily disabled
    // if (location.state?.packageType) {
    //   setPackageType(location.state.packageType);
    //   localStorage.setItem('skilllink_package', location.state.packageType);
    // }
  }, [location, user]);

  const checkUserTypeAndRedirect = async () => {
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', user?.id)
        .single();

      setUserType(profile?.user_type || null);
    } catch (error) {
      console.error('Error checking user type:', error);
    }
  };

  // Temporarily commenting out subscription checking function
  // const checkSubscription = async () => {
  //   try {
  //     const { data } = await supabase
  //       .from('subscriptions')
  //       .select('package_type')
  //       .eq('user_id', user?.id)
  //       .eq('status', 'active')
  //       .single();
      
  //     if (data?.package_type) {
  //       setPackageType(data.package_type);
  //       localStorage.setItem('skilllink_package', data.package_type);
  //     } else {
  //       // Fall back to localStorage
  //       const savedPackage = localStorage.getItem('skilllink_package');
  //       if (savedPackage) {
  //         setPackageType(savedPackage);
  //       }
  //     }
  //   } catch (error) {
  //     console.error("Error checking subscription:", error);
  //     // Fall back to localStorage
  //     const savedPackage = localStorage.getItem('skilllink_package');
  //     if (savedPackage) {
  //       setPackageType(savedPackage);
  //     }
  //   }
  // };

  return {
    packageType,
    activeSection,
    setActiveSection,
    userType
  };
};
