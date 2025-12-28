import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "@/App";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

const Settings = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border backdrop-blur-md bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/dashboard")} data-testid="back-button">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="font-serif text-2xl font-bold">Settings</div>
          <div className="w-32"></div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 md:px-12 py-12">
        <div className="mb-12">
          <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
            Account Settings
          </h1>
        </div>

        <div className="space-y-8">
          <Card className="p-8">
            <h2 className="font-medium text-lg mb-6">Profile Information</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium" data-testid="user-name">{user?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium" data-testid="user-email">{user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Subscription</p>
                <p className="font-medium capitalize" data-testid="user-subscription">{user?.subscription_tier}</p>
              </div>
            </div>
          </Card>

          <Card className="p-8">
            <h2 className="font-medium text-lg mb-4">Subscription Plans</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { name: "Free", price: "$0", features: ["3 brands/month", "5 documents/month"] },
                { name: "Pro", price: "$29", features: ["Unlimited brands", "50 documents/month", "No watermarks"] },
                { name: "Team", price: "$99", features: ["Everything in Pro", "5 team members", "API access"] }
              ].map((plan) => (
                <div key={plan.name} className="border border-border rounded-md p-6">
                  <h3 className="font-medium mb-2">{plan.name}</h3>
                  <p className="text-3xl font-bold mb-4">{plan.price}<span className="text-sm text-gray-500">/mo</span></p>
                  <ul className="space-y-2 text-sm text-gray-600">
                    {plan.features.map((feature, i) => (
                      <li key={i}>• {feature}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;