import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

const ProjectView = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border backdrop-blur-md bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/dashboard")} data-testid="back-button">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="font-serif text-2xl font-bold">Project View</div>
          <div className="w-32"></div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 md:px-12 py-12">
        <Card className="p-8 text-center">
          <h2 className="font-serif text-2xl font-medium mb-4">Project Details</h2>
          <p className="text-gray-600 mb-6">
            View and manage your brand projects and associated documents.
          </p>
          <Button onClick={() => navigate("/dashboard")} data-testid="back-to-dashboard">
            Back to Dashboard
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default ProjectView;