import React, { useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "@/App";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const AuthPage = () => {
  const { mode } = useParams();
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isSignup ? "/auth/register" : "/auth/login";
      const payload = isSignup
        ? { name: formData.name, email: formData.email, password: formData.password }
        : { email: formData.email, password: formData.password };

      const response = await axios.post(endpoint, payload);
      login(response.data.token, response.data.user);
      toast.success(isSignup ? "Account created successfully!" : "Welcome back!");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="font-serif text-4xl font-bold mb-2" data-testid="auth-heading">
              {isSignup ? "Create Account" : "Welcome Back"}
            </h1>
            <p className="text-gray-600">
              {isSignup
                ? "Start creating professional brands in minutes"
                : "Log in to continue your projects"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {isSignup && (
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  data-testid="name-input"
                  className="mt-2"
                />
              </div>
            )}

            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                data-testid="email-input"
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                data-testid="password-input"
                className="mt-2"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              data-testid="auth-submit-button"
            >
              {loading ? "Loading..." : isSignup ? "Create Account" : "Log In"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-gray-600">
              {isSignup ? "Already have an account?" : "Don't have an account?"}
            </span>
            {" "}
            <button
              onClick={() => navigate(isSignup ? "/auth/login" : "/auth/signup")}
              className="text-accent hover:underline font-medium"
              data-testid="auth-toggle-link"
            >
              {isSignup ? "Log In" : "Sign Up"}
            </button>
          </div>
        </div>
      </div>

      {/* Right side - Visual */}
      <div className="hidden md:block md:w-1/2 bg-muted relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/2457284/pexels-photo-2457284.jpeg"
            alt="Abstract geometric shapes"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="max-w-lg">
            <h2 className="font-serif text-5xl font-bold mb-6">
              Professional Branding Made Simple
            </h2>
            <p className="text-xl text-gray-600">
              Generate complete brand identities and format documents with AI precision.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;