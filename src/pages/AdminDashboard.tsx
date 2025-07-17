import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, MessageSquare, CheckSquare, BarChart3, LogOut, Shield, User, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

interface Expert {
  id: number;
  name: string;
  phone_number: string;
  email: string;
  gender: string;
  currently_employed: boolean;
  contract_type?: string;
  expertise_areas: string; // JSON string instead of array
  experience: string;
  certifications_url?: string;
  passport_photo_url?: string;
  created_at: string;
}

interface SME {
  id: number;
  email: string;
  company_name: string;
  company_logo?: string;
}

const AdminDashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [experts, setExperts] = useState<Expert[]>([]);
  const [smes, setSmes] = useState<SME[]>([]);

  useEffect(() => {
    if (user) {
      loadAdminData();
    }
  }, [user]);

  const loadAdminData = async () => {
    try {
      // Load experts from NestJS backend
      const response = await fetch('https://premium-promospace-production.up.railway.app/experts');
      const data = await response.json();
      setExperts(data.experts || []);
      // Load SMEs
      const smesRes = await fetch('https://premium-promospace-production.up.railway.app/auth/smes');
      const smesData = await smesRes.json();
      setSmes(smesData.smes || []);
    } catch (error: any) {
      console.error('Error loading admin data:', error.message);
      toast({
        title: "Error loading data",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Logged out",
        description: "You have been successfully logged out."
      });
    } catch (error: any) {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  // Redirect non-authenticated users
  if (!user) {
    return <Navigate to="/signin" />;
  }

  // Redirect non-admin users to their respective dashboards
  if (!user.is_admin) {
    return <Navigate to="/dashboard" />;
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-skilllink-green"></div>
      </div>
    );
  }

  const handleDeleteExpert = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this expert?')) return;
    const res = await fetch(`https://premium-promospace-production.up.railway.app/experts/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setExperts(experts.filter(e => e.id !== id));
      toast({ title: 'Expert deleted' });
    } else {
      toast({ title: 'Failed to delete expert', variant: 'destructive' });
    }
  };

  const handleDeleteSme = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this SME?')) return;
    const res = await fetch(`https://premium-promospace-production.up.railway.app/auth/smes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSmes(smes.filter(sme => sme.id !== id));
      toast({ title: 'SME deleted' });
    } else {
      toast({ title: 'Failed to delete SME', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="flex flex-col items-start">
              <img
                src="https://res.cloudinary.com/dkzw06zke/image/upload/v1748200742/skill_link_logo_hwmy6f.png"
                alt="SkillLink Logo"
                className="h-10 w-auto"
              />
                <h1 className="text-lg font-bold text-gray-900 mt-2">Admin Dashboard</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user.username || user.email}</span>
              <Button onClick={handleLogout} variant="outline" size="sm">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="experts">Experts</TabsTrigger>
            <TabsTrigger value="smes">SMEs</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Experts</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                  <div className="text-2xl font-bold">{experts.length}</div>
                  <p className="text-xs text-muted-foreground">
                    Registered experts
                  </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Tasks</CardTitle>
              <CheckSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">
                    Currently active
                  </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversations</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">
                    Active conversations
                  </p>
            </CardContent>
          </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">System Health</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold text-green-600">Good</div>
                  <p className="text-xs text-muted-foreground">
                    All systems operational
                  </p>
              </CardContent>
            </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="experts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Manage Experts</CardTitle>
                <CardDescription>
                  View and manage registered digital experts
                </CardDescription>
              </CardHeader>
              <CardContent>
                {experts.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No experts found</h3>
                    <p className="text-gray-500">Experts will appear here once they register.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {experts.map((expert) => (
                      <div key={expert.id} className="bg-white border rounded-lg p-6 shadow-sm">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start space-x-4">
                            {/* Expert Photo */}
                            <div className="flex-shrink-0">
                              {expert.passport_photo_url ? (
                                <img
                                  src={expert.passport_photo_url}
                                  alt={`${expert.name}'s photo`}
                                  className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                                  <User className="w-8 h-8 text-gray-400" />
                                </div>
                              )}
                            </div>

                            {/* Expert Details */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="text-lg font-semibold text-gray-900">{expert.name}</h3>
                                <Badge variant={expert.gender === 'male' ? 'default' : 'secondary'}>
                                  {expert.gender}
                                </Badge>
                                <Badge variant={expert.currently_employed ? 'default' : 'outline'}>
                                  {expert.currently_employed ? 'Employed' : 'Available'}
                                </Badge>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                                <div>
                                  <p><strong>Email:</strong> {expert.email}</p>
                                  <p><strong>Phone:</strong> {expert.phone_number}</p>
                                  <p><strong>Experience:</strong> {
                                    expert.experience === 'less-than-1' ? 'Less than 1 year' :
                                    expert.experience === '1-3' ? '1-3 years' :
                                    expert.experience === '4-5' ? '4-5 years' :
                                    expert.experience === '6-plus' ? '6+ years' : expert.experience
                                  }</p>
                                </div>
                      <div>
                        {expert.contract_type && (
                                    <p><strong>Contract Type:</strong> {expert.contract_type}</p>
                                  )}
                                  <p><strong>Expertise Areas:</strong></p>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {(() => {
                                      try {
                                        const areas = JSON.parse(expert.expertise_areas);
                                        return Array.isArray(areas) ? areas.map((area, index) => (
                                          <Badge key={index} variant="outline" className="text-xs">
                                            {area}
                                          </Badge>
                                        )) : [expert.expertise_areas];
                                      } catch (e) {
                                        return [expert.expertise_areas || 'No expertise areas'];
                                      }
                                    })().map((area, index) => (
                                      <Badge key={index} variant="outline" className="text-xs">
                                        {area}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Certifications */}
                        {expert.certifications_url && (
                                <div className="mt-3">
                                  <p className="text-sm font-medium text-gray-700 mb-1">Certifications:</p>
                                  <div className="flex flex-wrap gap-2">
                                    {(() => {
                                      let certs: string[] = [];
                                      try {
                                        certs = JSON.parse(expert.certifications_url);
                                      } catch {
                                        certs = expert.certifications_url.split(',');
                                      }
                                      return certs;
                                    })().map((url, index) => (
                                      <a
                                        key={index}
                                        href={url.trim()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center px-2 py-1 text-xs bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors"
                                      >
                                        <Star className="w-3 h-3 mr-1" />
                                        Certification {index + 1}
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <div className="mt-3 text-xs text-gray-500">
                                Registered: {new Date(expert.created_at).toLocaleDateString()}
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col space-y-2">
                        <Button
                              onClick={() => handleDeleteExpert(expert.id)}
                          variant="destructive"
                              size="sm"
                        >
                          Delete
                        </Button>
                          </div>
                      </div>
                    </div>
                  ))}
                  </div>
                  )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="smes" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Registered SMEs</CardTitle>
                <CardDescription>
                  View and manage registered SMEs
                </CardDescription>
              </CardHeader>
              <CardContent>
                {smes.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No SMEs found</h3>
                    <p className="text-gray-500">SMEs will appear here once they register.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {smes.map((sme) => (
                      <div key={sme.id} className="bg-white border rounded-lg p-6 shadow-sm flex items-center gap-6">
                        {/* SME Logo */}
                        <div className="flex-shrink-0">
                          {sme.company_logo ? (
                            <img
                              src={sme.company_logo}
                              alt={`${sme.company_name} logo`}
                              className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                              <Users className="w-8 h-8 text-gray-400" />
                            </div>
                          )}
                        </div>
                        {/* SME Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-gray-900">{sme.company_name}</h3>
                          <p className="text-sm text-gray-600"><strong>Email:</strong> {sme.email}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteSme(sme.id)}
                          className="ml-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold shadow transition-all"
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Analytics Dashboard</CardTitle>
                <CardDescription>
                  System analytics and insights (coming soon)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics coming soon</h3>
                  <p className="text-gray-500">Detailed analytics will be available in the next update.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
