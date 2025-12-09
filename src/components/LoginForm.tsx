
import React, { useState } from 'react';
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useNavigate } from 'react-router-dom';
import { useToast } from "../hooks/use-toast";
import ForgotPasswordModal from "./ForgotPasswordModal";

interface LoginFormProps {
  onSwitchToRegister: () => void;
  onClose: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSwitchToRegister, onClose }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Simulate login - in a real app this would call your authentication service
      console.log('Login attempt:', formData);
      
      toast({
        title: "Welcome back!",
        description: "You have successfully logged in.",
      });
      
      // For demo purposes, just navigate to dashboard
      navigate('/dashboard');
      onClose();
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Login Error",
        description: "Invalid credentials",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
        <div className="text-center space-y-2">
          <button
            type="button"
            onClick={() => setIsForgotPasswordOpen(true)}
            className="block w-full text-sm text-muted-foreground hover:underline"
          >
            Forgot password?
          </button>
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-sm text-muted-foreground hover:underline"
          >
            Don't have an account? Sign up
          </button>
        </div>
      </form>
      <ForgotPasswordModal
        isOpen={isForgotPasswordOpen}
        onClose={() => setIsForgotPasswordOpen(false)}
      />
    </>
  );
};

export default LoginForm;