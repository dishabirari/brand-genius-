import React, { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "@/App";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Palette, FileText, Folder, Plus, LogOut, Settings as SettingsIcon } from "lucide-react";
import { toast } from "sonner";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get("/dashboard/stats");
      setStats(response.data);
    } catch (error) {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    toast.success("Logged out successfully");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <nav className="border-b border-border backdrop-blur-md bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
          <div className="font-serif text-2xl font-bold cursor-pointer" onClick={() => navigate("/dashboard")} data-testid="dashboard-logo">
            BrandGenius
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600" data-testid="user-greeting">
              {user?.name}
            </div>
            <Button variant="ghost" size="icon" onClick={() => navigate("/settings")} data-testid="settings-button">
              <SettingsIcon className="h-4 w-4" />
            </Button>
            <Button variant="ghost" onClick={handleLogout} data-testid="logout-button">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-lg text-gray-600">
            {stats?.brands_count === 0 && stats?.documents_count === 0
              ? "Start by creating your first brand identity or formatting a document."
              : "Continue where you left off or start something new."}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Card className="p-8 cursor-pointer hover:shadow-lg transition-card" onClick={() => navigate("/brand/new")} data-testid="create-brand-card">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-primary rounded-md flex items-center justify-center flex-shrink-0">
                <Palette className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-serif text-xl font-medium mb-2">Generate Brand Identity</h3>
                <p className="text-sm text-gray-600 mb-4">
                  AI-powered brand creation with colors, typography, and logo concepts
                </p>
                <Button size="sm" data-testid="start-brand-generation">
                  <Plus className="h-4 w-4 mr-2" />
                  Start Generator
                </Button>
              </div>
            </div>
          </Card>

          <Card className="p-8 cursor-pointer hover:shadow-lg transition-card" onClick={() => navigate("/studio")} data-testid="format-document-card">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-accent rounded-md flex items-center justify-center flex-shrink-0">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-serif text-xl font-medium mb-2">Format Document</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Transform content with AI formatting and brand styling
                </p>
                <Button size="sm" variant="outline" data-testid="start-document-formatting">
                  <Plus className="h-4 w-4 mr-2" />
                  Open Studio
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Palette className="h-5 w-5 text-accent" />
              <span className="text-sm font-medium text-gray-600">Brands</span>
            </div>
            <div className="text-3xl font-bold" data-testid="brands-count">{stats?.brands_count || 0}</div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <FileText className="h-5 w-5 text-accent" />
              <span className="text-sm font-medium text-gray-600">Documents</span>
            </div>
            <div className="text-3xl font-bold" data-testid="documents-count">{stats?.documents_count || 0}</div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Folder className="h-5 w-5 text-accent" />
              <span className="text-sm font-medium text-gray-600">Projects</span>
            </div>
            <div className="text-3xl font-bold" data-testid="projects-count">{stats?.projects_count || 0}</div>
          </Card>

          <Card className="p-6 bg-accent text-white">
            <div className="text-sm font-medium mb-2">Subscription</div>
            <div className="text-2xl font-bold capitalize" data-testid="subscription-tier">{user?.subscription_tier || "Free"}</div>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Recent Brands */}
          <div>
            <h2 className="font-serif text-2xl font-medium mb-6">Recent Brands</h2>
            {stats?.recent_brands?.length > 0 ? (
              <div className="space-y-4">
                {stats.recent_brands.map((brand) => (
                  <Card key={brand.id} className="p-6 hover:shadow-md transition-card cursor-pointer" onClick={() => navigate(`/project/${brand.id}`)} data-testid={`brand-card-${brand.id}`}>
                    <div className="flex items-start gap-4">
                      <div className="flex gap-1">
                        {brand.colors?.slice(0, 3).map((color, i) => (
                          <div
                            key={i}
                            className="w-8 h-8 rounded border border-border"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium mb-1">{brand.name}</h3>
                        <p className="text-sm text-gray-600">{brand.industry}</p>
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(brand.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <Palette className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No brands created yet</p>
                <Button size="sm" onClick={() => navigate("/brand/new")} data-testid="create-first-brand">
                  Create Your First Brand
                </Button>
              </Card>
            )}
          </div>

          {/* Recent Documents */}
          <div>
            <h2 className="font-serif text-2xl font-medium mb-6">Recent Documents</h2>
            {stats?.recent_documents?.length > 0 ? (
              <div className="space-y-4">
                {stats.recent_documents.map((doc) => (
                  <Card key={doc.id} className="p-6 hover:shadow-md transition-card cursor-pointer" data-testid={`document-card-${doc.id}`}>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-secondary rounded flex items-center justify-center flex-shrink-0">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium mb-1">{doc.title}</h3>
                        <p className="text-xs text-gray-400">
                          {new Date(doc.created_at).toLocaleDateString()} • {doc.status}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No documents formatted yet</p>
                <Button size="sm" variant="outline" onClick={() => navigate("/studio")} data-testid="format-first-document">
                  Format Your First Document
                </Button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;