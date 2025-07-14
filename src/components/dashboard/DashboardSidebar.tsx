import { useState } from 'react';
import { LayoutDashboard, Users, ChartBar, Menu, X, Home, BarChart2, Settings, LogOut, MessageSquare, FileText, Image as ImageIcon, Link2, GraduationCap, UserCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface SidebarProps {
  services: {
    id: string;
    title: string;
    icon: React.ReactNode;
  }[];
  packageType: string;
  activeSection: string;
  onSectionChange: (sectionId: string) => void;
}

const DashboardSidebar = ({ services, packageType, activeSection, onSectionChange }: SidebarProps) => {
  const [expanded, setExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  // Filter services based on package type
  const getAvailableServices = () => {
    // All packages get some services
    const baseServices = ['web-dev', 'seo', 'social', 'email', 'analytics'];
    
    // Based on package, add more services
    if (packageType === 'professional') {
      return [...baseServices, 'content', 'ecommerce'];
    } else if (packageType === 'enterprise') {
      return services.map(service => service.id); // All services
    }
    
    return baseServices; // Starter package gets only base services
  };
  
  const availableServiceIds = getAvailableServices();
  
  const handleSectionClick = (sectionId: string, e?: React.MouseEvent) => {
    e?.preventDefault();
    onSectionChange(sectionId);
    if (window.innerWidth < 1024) { // Close mobile menu on smaller screens
      setMobileOpen(false);
    }
  };
  
  return (
    <>
      {/* Mobile menu button */}
      <button
        className="fixed z-50 bottom-4 right-4 lg:hidden bg-skilllink-green text-white p-3 rounded-full shadow-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
      
      {/* Sidebar */}
      <div 
        className={cn(
          "bg-white border-r border-gray-200 transition-all duration-300 flex flex-col",
          expanded ? "w-64" : "w-20",
          mobileOpen ? "fixed inset-y-0 left-0 z-40" : "hidden lg:flex"
        )}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className={cn("flex items-center", !expanded && "hidden")}>
            <img
              src="https://res.cloudinary.com/dkzw06zke/image/upload/v1748200742/skill_link_logo_hwmy6f.png"
              alt="SkillLink Logo"
              className="h-10 w-auto"
            />
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded-md hover:bg-gray-100 lg:block hidden"
          >
            <Menu size={20} />
          </button>
        </div>
        
        {/* Sidebar content */}
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="px-2 space-y-1">
            {/* Services based on package */}
            <div className="pb-2">
              {expanded && (
                <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  Services
                </h3>
              )}
            </div>
            
            {services.map((service) => {
              const isAvailable = availableServiceIds.includes(service.id);
              
              return (
                <a
                  key={service.id}
                  href={`#${service.id}`}
                  onClick={(e) => isAvailable && handleSectionClick(service.id, e)}
                  className={cn(
                    "flex items-center px-3 py-2 text-sm font-medium rounded-md",
                    activeSection === service.id && isAvailable
                      ? "bg-skilllink-green bg-opacity-10 text-skilllink-green"
                      : isAvailable 
                        ? "text-gray-700 hover:bg-gray-100" 
                        : "text-gray-400 cursor-not-allowed"
                  )}
                >
                  <div className="mr-3 h-5 w-5">{service.icon}</div>
                  {expanded && (
                    <span>
                      {service.title}
                      {!isAvailable && " (Upgrade)"}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>
        
        {/* Sidebar footer */}
        <div className="p-4 border-t border-gray-200">
          {/* Profile Link */}
          <a 
            href="#" 
            onClick={(e) => handleSectionClick('profile', e)}
            className={cn(
              "flex items-center px-3 py-2 text-sm font-medium rounded-md",
              activeSection === 'profile'
                ? "bg-skilllink-green bg-opacity-10 text-skilllink-green"
                : "text-gray-700 hover:bg-gray-100"
            )}
          >
            <UserCircle className="mr-3 h-5 w-5" />
            {expanded && <span>Your Profile</span>}
          </a>
        </div>
      </div>
    </>
  );
};

export default DashboardSidebar;
