import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, MessageSquare, CheckSquare, BarChart3, LogOut, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SMEUser {
  id: string;
  full_name: string;
  created_at: string;
  user_type: string;
}

interface Expert {
  id: string;
  full_name: string;
  specialization: string;
  availability_status: string;
  experience_years: number;
}

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  assigned_to: string;
  assigned_by: string;
  created_at: string;
  expert_name: string;
  sme_name: string;
}

interface Conversation {
  id: string;
  subject: string;
  status: string;
  created_at: string;
  expert_name: string;
  sme_name: string;
}

const AdminDashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [smeUsers, setSmeUsers] = useState<SMEUser[]>([]);
  const [experts, setExperts] = useState<Expert[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    if (user) {
      checkUserTypeAndLoadData();
    }
  }, [user]);

  const checkUserTypeAndLoadData = async () => {
    try {
      // Check user type
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', user?.id)
        .single();

      const userTypeValue = profile?.user_type as string;
      setUserType(userTypeValue);

      if (userTypeValue === 'admin') {
        await loadAdminData();
      }
    } catch (error: any) {
      console.error('Error checking user profile:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAdminData = async () => {
    try {
      // Load SME users
      const { data: smeData } = await supabase
        .from('profiles')
        .select('id, full_name, created_at, user_type')
        .eq('user_type', 'sme')
        .order('created_at', { ascending: false });

      setSmeUsers(smeData || []);

      // Load experts with their profile data
      const { data: expertData } = await supabase
        .from('profiles')
        .select(`
          id,
          full_name,
          digital_expert_profiles (
            specialization,
            availability_status,
            experience_years
          )
        `)
        .eq('user_type', 'digital_expert');

      if (expertData) {
        const formattedExperts = expertData.map(expert => {
          const expertProfile = Array.isArray(expert.digital_expert_profiles) 
            ? expert.digital_expert_profiles[0] 
            : expert.digital_expert_profiles;
          
          return {
            id: expert.id,
            full_name: expert.full_name || 'Unknown',
            specialization: expertProfile?.specialization || 'Not specified',
            availability_status: expertProfile?.availability_status || 'unknown',
            experience_years: expertProfile?.experience_years || 0
          };
        });
        setExperts(formattedExperts);
      }

      // Load tasks with related user names
      const { data: taskData } = await supabase
        .from('tasks')
        .select(`
          id,
          title,
          status,
          priority,
          assigned_to,
          assigned_by,
          created_at
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (taskData) {
        // Get user names for tasks
        const userIds = [...new Set([
          ...taskData.map(t => t.assigned_to),
          ...taskData.map(t => t.assigned_by)
        ])];

        const { data: userData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', userIds);

        const userMap = (userData || []).reduce((acc, user) => {
          acc[user.id] = user.full_name || 'Unknown';
          return acc;
        }, {} as Record<string, string>);

        const formattedTasks = taskData.map(task => ({
          ...task,
          expert_name: userMap[task.assigned_to] || 'Unknown',
          sme_name: userMap[task.assigned_by] || 'Unknown'
        }));

        setTasks(formattedTasks);
      }

      // Load conversations with related user names
      const { data: conversationData } = await supabase
        .from('conversations')
        .select(`
          id,
          subject,
          status,
          created_at,
          expert_id,
          sme_id
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (conversationData) {
        // Get user names for conversations
        const userIds = [...new Set([
          ...conversationData.map(c => c.expert_id),
          ...conversationData.map(c => c.sme_id)
        ])];

        const { data: userData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', userIds);

        const userMap = (userData || []).reduce((acc, user) => {
          acc[user.id] = user.full_name || 'Unknown';
          return acc;
        }, {} as Record<string, string>);

        const formattedConversations = conversationData.map(conv => ({
          ...conv,
          expert_name: userMap[conv.expert_id] || 'Unknown',
          sme_name: userMap[conv.sme_id] || 'Unknown'
        }));

        setConversations(formattedConversations);
      }
    } catch (error: any) {
      console.error('Error loading admin data:', error.message);
      toast({
        title: "Error loading data",
        description: error.message,
        variant: "destructive"
      });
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
    return <Navigate to="/auth" />;
  }

  // Redirect non-admin users to their respective dashboards
  if (!loading && userType !== 'admin') {
    if (userType === 'digital_expert') {
      return <Navigate to="/expert-dashboard" />;
    }
    return <Navigate to="/dashboard" />;
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-skilllink-green"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img
                src="https://res.cloudinary.com/dkzw06zke/image/upload/v1748200742/skill_link_logo_hwmy6f.png"
                alt="SkillLink Logo"
                className="h-10 w-auto"
              />
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-purple-600" />
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto p-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total SMEs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{smeUsers.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Experts</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{experts.filter(e => e.availability_status === 'available').length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Tasks</CardTitle>
              <CheckSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{tasks.filter(t => t.status !== 'completed').length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversations</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{conversations.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="smes" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="smes">SME Users</TabsTrigger>
            <TabsTrigger value="experts">Experts</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="conversations">Conversations</TabsTrigger>
          </TabsList>
          
          <TabsContent value="smes" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Registered SME Users</CardTitle>
                <CardDescription>View all SME users registered in the system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {smeUsers.map(sme => (
                    <div key={sme.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold">{sme.full_name || 'No name set'}</h3>
                        <p className="text-sm text-gray-600">Registered: {new Date(sme.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="text-sm text-gray-500">
                        User Type: {sme.user_type}
                      </div>
                    </div>
                  ))}
                  {smeUsers.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No SME users found</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="experts" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Digital Experts</CardTitle>
                <CardDescription>View all digital experts and their availability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {experts.map(expert => (
                    <div key={expert.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold">{expert.full_name}</h3>
                        <p className="text-sm text-gray-600">{expert.specialization}</p>
                        <p className="text-xs text-gray-500">{expert.experience_years} years experience</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          expert.availability_status === 'available' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {expert.availability_status}
                        </span>
                      </div>
                    </div>
                  ))}
                  {experts.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No experts found</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="tasks" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Task Management</CardTitle>
                <CardDescription>View all tasks and their current status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tasks.map(task => (
                    <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h3 className="font-semibold">{task.title}</h3>
                        <p className="text-sm text-gray-600">
                          Assigned by: {task.sme_name} → Expert: {task.expert_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Created: {new Date(task.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          task.status === 'completed' ? 'bg-green-100 text-green-800' :
                          task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {task.status}
                        </span>
                        <br />
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          task.priority === 'high' ? 'bg-red-100 text-red-800' :
                          task.priority === 'medium' ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                  {tasks.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No tasks found</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="conversations" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Conversation History</CardTitle>
                <CardDescription>View all conversations between SMEs and experts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {conversations.map(conversation => (
                    <div key={conversation.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h3 className="font-semibold">{conversation.subject}</h3>
                        <p className="text-sm text-gray-600">
                          Between: {conversation.sme_name} ↔ {conversation.expert_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          Started: {new Date(conversation.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          conversation.status === 'active' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {conversation.status}
                        </span>
                      </div>
                    </div>
                  ))}
                  {conversations.length === 0 && (
                    <p className="text-center text-gray-500 py-8">No conversations found</p>
                  )}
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
