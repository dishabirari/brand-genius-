import React from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, FileText, Palette, ArrowRight, Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b border-border backdrop-blur-md bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
          <div className="font-serif text-2xl font-bold" data-testid="logo">
            BrandGenius
          </div>
          <div className="flex gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/auth/login")}
              data-testid="login-button"
            >
              Login
            </Button>
            <Button
              onClick={() => navigate("/auth/signup")}
              data-testid="signup-button"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-7">
              <h1 className="font-serif text-5xl md:text-6xl font-bold tracking-tight leading-tight mb-6">
                From Brand Concept to Professional Output
              </h1>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed mb-8">
                Generate complete brand identities and format documents with AI-powered precision. 
                Professional results in minutes, not weeks.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  size="lg"
                  onClick={() => navigate("/auth/signup")}
                  className="h-12 px-8"
                  data-testid="hero-cta-button"
                >
                  Start Free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                  className="h-12 px-8"
                >
                  See How It Works
                </Button>
              </div>
            </div>
            <div className="md:col-span-5">
              <div className="relative">
                <div className="aspect-square rounded-md overflow-hidden border border-border shadow-lg">
                  <img
                    src="https://images.pexels.com/photos/5712501/pexels-photo-5712501.jpeg"
                    alt="Creative workspace"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 bg-white border border-border rounded-md p-4 shadow-md">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Zap className="h-4 w-4 text-accent" />
                    <span>AI-Powered</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual Value Proposition */}
      <section className="py-24 bg-muted" id="features">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
              Two Powerful Tools, One Platform
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Whether you're building a brand from scratch or formatting content, 
              we've got you covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Brand Generator */}
            <div className="bg-white border border-border rounded-md p-8 shadow-sm transition-card">
              <div className="w-12 h-12 bg-primary rounded-md flex items-center justify-center mb-6">
                <Palette className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-serif text-2xl md:text-3xl font-medium mb-4">
                Brand Generator
              </h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                AI-powered brand identity creation in 60 seconds. Get color palettes, 
                typography systems, manifestos, and logo concepts.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "5 brand concepts per generation",
                  "Color psychology & rationale",
                  "Typography pairing recommendations",
                  "3-Word brand manifesto",
                  "AI-generated logo concepts"
                ].map((feature, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                onClick={() => navigate("/auth/signup")}
                className="w-full"
                data-testid="brand-generator-cta"
              >
                Try Brand Generator
              </Button>
            </div>

            {/* Document Formatter */}
            <div className="bg-white border border-border rounded-md p-8 shadow-sm transition-card">
              <div className="w-12 h-12 bg-accent rounded-md flex items-center justify-center mb-6">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <h3 className="font-serif text-2xl md:text-3xl font-medium mb-4">
                Brand Studio
              </h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Transform raw documents into professionally formatted content with 
                your brand identity applied automatically.
              </p>
              <ul className="space-y-3 mb-8">
                {[
                  "AI content structure detection",
                  "Auto-apply brand styling",
                  "Smart layout engine",
                  "Typography hierarchy mapping",
                  "Export in multiple formats"
                ].map((feature, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                onClick={() => navigate("/auth/signup")}
                variant="outline"
                className="w-full"
                data-testid="brand-studio-cta"
              >
                Try Brand Studio
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16">
            <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
              Professional Results, Minimal Effort
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "AI-Powered Generation",
                description: "Gemini 3 Flash analyzes your concept and generates professional brand identities with rationale.",
                icon: Sparkles
              },
              {
                title: "Intelligent Formatting",
                description: "Smart layout engine applies typography hierarchy, color systems, and white space optimization.",
                icon: FileText
              },
              {
                title: "Multi-Format Export",
                description: "Export to HTML/CSS, PDF, DOCX, Figma, and more. Ready for production.",
                icon: ArrowRight
              }
            ].map((feature, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 bg-secondary rounded-md flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-serif text-xl font-medium mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary text-white">
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center">
          <h2 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-6">
            Start Building Your Brand Today
          </h2>
          <p className="text-xl text-white/80 mb-8">
            Free tier includes 3 brand generations and 5 document formatting credits.
            No credit card required.
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => navigate("/auth/signup")}
            className="h-12 px-8"
            data-testid="footer-cta-button"
          >
            Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center text-sm text-gray-500">
          <p>&copy; 2025 BrandGenius Studio Pro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;