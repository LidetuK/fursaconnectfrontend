
import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import { registerUser, loginUser } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

type ModernAuthModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPackage?: string;
  initialTab?: "signin" | "signup";
};

const ModernAuthModal: React.FC<ModernAuthModalProps> = ({ 
  open, 
  onOpenChange, 
  selectedPackage,
  initialTab = "signin"
}) => {
  const [tab, setTab] = useState<"signin" | "signup">(initialTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { refreshUser } = useAuth();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (tab === "signup") {
        await registerUser({ email: email.trim(), password: password.trim(), name: "user" });
        toast({
          title: "Account created successfully!",
          description: "Registration successful. You can now sign in.",
        });
        setTab("signin");
        setLoading(false);
        return;
      }
      
      // Use the same login logic as SignIn.tsx
      const res = await fetch('https://premium-promospace-production.up.railway.app/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Login failed');
      }

      const data = await res.json();
      console.log('Login successful, received data:', data);
      
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      // Refresh the auth context to update user state
      await refreshUser();
      
      toast({
        title: "Login successful!",
        description: `Welcome back, ${data.user?.email || email}!`,
      });
      
      onOpenChange(false);
      
      // Redirect based on user type
      console.log('Redirecting user:', data.user);
      if (data.user.is_admin) {
        console.log('Redirecting to admin dashboard...');
        navigate('/admin-dashboard', { replace: true });
      } else {
        console.log('Redirecting to dashboard...');
        navigate('/dashboard', { replace: true });
      }
    } catch (error: any) {
      let errorMessage = error.message || "An error occurred during authentication";
      toast({
        title: tab === "signup" ? "Sign up failed" : "Sign in failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] border-0 bg-white/95 backdrop-blur-xl shadow-2xl">
        <DialogTitle>{tab === "signin" ? "Sign In" : "Sign Up"}</DialogTitle>
        <p id="auth-modal-desc" className="text-gray-600 mb-4">
          {tab === "signin" ? "Sign in to your account" : "Create a new account"}
        </p>
        {/* Tab Selector */}
        <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
          <Button
            variant={tab === "signin" ? "default" : "ghost"}
            onClick={() => setTab("signin")}
            disabled={loading}
            className={`flex-1 rounded-lg font-medium transition-all ${
              tab === "signin" 
                ? "bg-white shadow-sm text-emerald-600" 
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            <LogIn className="mr-2 h-4 w-4" />
            Sign In
          </Button>
          <Button
            variant={tab === "signup" ? "default" : "ghost"}
            onClick={() => setTab("signup")}
            disabled={loading}
            className={`flex-1 rounded-lg font-medium transition-all ${
              tab === "signup" 
                ? "bg-white shadow-sm text-emerald-600" 
                : "text-gray-600 hover:text-gray-800"
            }`}
          >
            <UserPlus className="mr-2 h-4 w-4" />
            Sign Up
          </Button>
        </div>

        <form className="space-y-4" onSubmit={handleAuth} aria-describedby="auth-modal-desc">
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-gray-700">
              Email
            </label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              className="h-12"
              autoComplete="email"
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium text-gray-700">
              Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              className="h-12"
              autoComplete={tab === "signin" ? "current-password" : "new-password"}
            />
          </div>
          
          <Button
            type="submit"
            className="w-full h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg"
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="animate-spin mr-2 h-4 w-4" />
            ) : null}
            {tab === "signin" ? "Sign In" : "Sign Up"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Need help? Contact our support team for assistance.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ModernAuthModal;
