
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { loginUser, registerUser, testLoginEndpoint, testAuth, testJwt, testDatabase, healthCheck, testProtected, ping, listUsers, getSmeUsers, verifyJwt } from '@/lib/api';

const SignIn = () => {
  // Only show sign-in (no sign-up)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();
  const { refreshUser, user } = useAuth();

  // Test login endpoint function
  const handleTestLogin = async () => {
    console.log('Testing login endpoint...');
    const result = await testLoginEndpoint();
    if (result.success) {
      toast({
        title: "Login Test Successful",
        description: `Successfully logged in as ${result.credentials.type}`,
      });
      // Auto-fill the form with working credentials
      setEmail(result.credentials.email);
      setPassword(result.credentials.password);
    } else {
      toast({
        title: "Login Test Failed",
        description: "All test credentials failed. Check backend setup.",
        variant: "destructive"
      });
    }
  };

  // Test authentication function
  const handleTestAuth = async () => {
    console.log('Testing authentication...');
    const result = await testAuth();
    toast({
      title: "Auth Test Result",
      description: `Has JWT Cookie: ${result.hasJwtCookie}, Has Auth Header: ${result.hasAuthHeader}`,
    });
  };

  // Test JWT function
  const handleTestJwt = async () => {
    console.log('Testing JWT...');
    const result = await testJwt();
    toast({
      title: "JWT Test Result",
      description: `Success: ${result.success}, JWT Secret Set: ${result.jwtSecretSet}`,
    });
  };

  // Test database function
  const handleTestDatabase = async () => {
    console.log('Testing database...');
    const result = await testDatabase();
    toast({
      title: "Database Test Result",
      description: `Success: ${result.success}, Admin: ${result.adminUsersCount}, Users: ${result.usersCount}, SMEs: ${result.smesCount}`,
    });
  };

  // Health check function
  const handleHealthCheck = async () => {
    console.log('Checking health...');
    const result = await healthCheck();
    toast({
      title: "Health Check Result",
      description: `Status: ${result.status}, JWT Secret: ${result.jwtSecretSet ? 'Set' : 'Not Set'}`,
    });
  };

  // Test protected endpoint function
  const handleTestProtected = async () => {
    console.log('Testing protected endpoint...');
    const result = await testProtected();
    toast({
      title: "Protected Endpoint Test",
      description: result.success ? `Success: ${result.data.message}` : `Failed: ${result.message}`,
    });
  };

  // Ping function
  const handlePing = async () => {
    console.log('Pinging backend...');
    const result = await ping();
    toast({
      title: "Ping Test",
      description: `Has JWT Cookie: ${result.hasJwtCookie}, Has Auth Header: ${result.hasAuthHeader}`,
    });
  };

  // List users function
  const handleListUsers = async () => {
    console.log('Listing users...');
    const result = await listUsers();
    toast({
      title: "List Users",
      description: `Total: ${result.totalUsers}, Admin: ${result.adminUsers?.length || 0}, Users: ${result.users?.length || 0}, SMEs: ${result.smes?.length || 0}`,
    });
  };

  // Get SME users function
  const handleGetSmeUsers = async () => {
    console.log('Getting SME users...');
    const result = await getSmeUsers();
    if (result.smes && result.smes.length > 0) {
      const smeList = result.smes.map(sme => `${sme.email} (${sme.company_name})`).join(', ');
      toast({
        title: "SME Users Available",
        description: smeList,
      });
      // Also log to console for easy copying
      console.log('SME Users for login:', result.smes);
    } else {
      toast({
        title: "No SME Users",
        description: "No SME users found in database",
      });
    }
  };

  // Verify JWT function
  const handleVerifyJwt = async () => {
    console.log('Verifying JWT...');
    const result = await verifyJwt();
    toast({
      title: "JWT Verification",
      description: result.success ? `Valid: ${result.payload?.email}` : `Invalid: ${result.error}`,
    });
  };

  // If user is already logged in, redirect to appropriate dashboard
  useEffect(() => {
    if (user) {
      console.log('User already logged in, redirecting...');
      if (user.is_admin) {
        navigate('/admin-dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [user, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    console.log('=== FRONTEND LOGIN ATTEMPT START ===');
    console.log('Frontend login attempt:', { email, password: password ? '***provided***' : '***missing***' });
    console.log('Cookies before login:', document.cookie);
    
    try {
      // Use the loginUser function from api.ts
      console.log('Calling loginUser function...');
      const data = await loginUser({ email, password });
      console.log('Login successful, received data:', data);
      console.log('Cookies after login:', document.cookie);
      
      // Store token and user data
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      console.log('User data stored in localStorage');
      console.log('User data:', data.user);
      console.log('Is admin?', data.user.is_admin);
      
      // Test ping endpoint after login
      console.log('Testing ping endpoint after login...');
      try {
        const pingResult = await ping();
        console.log('Ping result after login:', pingResult);
      } catch (pingError) {
        console.error('Ping failed after login:', pingError);
      }
      
      // Refresh the auth context to update user state
      console.log('Refreshing auth context...');
      await refreshUser();
      
      console.log('About to redirect user:', data.user);
      if (data.user.is_admin) {
        console.log('Redirecting to admin dashboard...');
        navigate('/admin-dashboard', { replace: true });
      } else {
        console.log('Redirecting to dashboard...');
        navigate('/dashboard', { replace: true });
      }
    } catch (err: any) {
      console.error('=== FRONTEND LOGIN ERROR ===');
      console.error('Login failed with error:', err);
      console.error('Error message:', err.message);
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
      console.log('=== FRONTEND LOGIN ATTEMPT END ===');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-inter">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center mb-6">
          <img
            src="https://res.cloudinary.com/dkzw06zke/image/upload/v1750003246/skill_link_premium_yjv3bn.png"
            alt="SkillLink Premium"
            className="h-12 w-auto"
          />
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-gray-900">
          Sign In
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Sign in to access your dashboard
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white/80 backdrop-blur-sm py-8 px-4 shadow-xl border border-white/20 sm:rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                Email or Username
              </label>
              <input
                id="email"
                name="email"
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50"
                placeholder="Enter your email or username"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none block w-full px-4 py-3 border border-gray-200 rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white/50"
                placeholder="Enter your password"
              />
            </div>

            <div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                ) : null}
                Sign In
              </Button>
            </div>
            
            {/* Test Login Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleTestLogin}
              >
                Test Login Endpoint
              </Button>
            </div>
            
            {/* Test Auth Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleTestAuth}
              >
                Test Authentication
              </Button>
            </div>
            
            {/* Test JWT Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleTestJwt}
              >
                Test JWT
              </Button>
            </div>
            
            {/* Test Database Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleTestDatabase}
              >
                Test Database
              </Button>
            </div>
            
            {/* Health Check Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleHealthCheck}
              >
                Health Check
              </Button>
            </div>
            
            {/* Test Protected Endpoint Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleTestProtected}
              >
                Test Protected Endpoint
              </Button>
            </div>
            
            {/* Ping Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handlePing}
              >
                Ping Backend
              </Button>
            </div>
            
            {/* List Users Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleListUsers}
              >
                List Users
              </Button>
            </div>

            {/* Get SME Users Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleGetSmeUsers}
              >
                Get SME Users
              </Button>
            </div>

            {/* Verify JWT Button */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={handleVerifyJwt}
              >
                Verify JWT
              </Button>
            </div>
            
            {error && <div className="text-center text-red-600 font-medium mt-2">{error}</div>}
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Need help? Contact our support team for assistance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
