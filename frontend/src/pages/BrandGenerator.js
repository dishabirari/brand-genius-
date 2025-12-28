import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Sparkles, Save, Palette } from "lucide-react";
import { toast } from "sonner";

const BrandGenerator = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    business_concept: "",
    industry: "",
    target_audience: "",
    brand_personality: ""
  });
  const [generatedBrand, setGeneratedBrand] = useState(null);

  const handleGenerate = async () => {
    if (!formData.business_concept || !formData.industry || !formData.target_audience) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post("/brands/generate", formData);
      setGeneratedBrand(response.data.brand_data);
      setStep(2);
      toast.success("Brand generated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to generate brand");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const brandToSave = {
        ...generatedBrand,
        concept: formData.business_concept,
        industry: formData.industry
      };
      const response = await axios.post("/brands/save", brandToSave);
      toast.success("Brand saved successfully!");
      navigate("/dashboard");
    } catch (error) {
      toast.error("Failed to save brand");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border backdrop-blur-md bg-white/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 md:px-12 h-16 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/dashboard")} data-testid="back-button">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="font-serif text-2xl font-bold">Brand Generator</div>
          <div className="w-32"></div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 md:px-12 py-12">
        {step === 1 ? (
          <div>
            <div className="mb-12">
              <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
                Generate Your Brand Identity
              </h1>
              <p className="text-lg text-gray-600">
                Answer a few questions and let AI create a professional brand identity in 60 seconds.
              </p>
            </div>

            <Card className="p-8 md:p-12">
              <div className="space-y-8">
                <div>
                  <Label htmlFor="business_concept" className="text-base font-medium mb-2 block">
                    Business Concept *
                  </Label>
                  <Textarea
                    id="business_concept"
                    placeholder="e.g., A sustainable fashion brand selling eco-friendly clothing made from recycled materials"
                    value={formData.business_concept}
                    onChange={(e) => setFormData({ ...formData, business_concept: e.target.value })}
                    rows={4}
                    data-testid="business-concept-input"
                  />
                  <p className="text-sm text-gray-500 mt-2">Describe your business idea in detail</p>
                </div>

                <div>
                  <Label htmlFor="industry" className="text-base font-medium mb-2 block">
                    Industry *
                  </Label>
                  <Input
                    id="industry"
                    placeholder="e.g., Fashion & Apparel, Technology, Food & Beverage"
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    data-testid="industry-input"
                  />
                </div>

                <div>
                  <Label htmlFor="target_audience" className="text-base font-medium mb-2 block">
                    Target Audience *
                  </Label>
                  <Textarea
                    id="target_audience"
                    placeholder="e.g., Environmentally-conscious millennials and Gen Z consumers, aged 25-35, urban professionals"
                    value={formData.target_audience}
                    onChange={(e) => setFormData({ ...formData, target_audience: e.target.value })}
                    rows={3}
                    data-testid="target-audience-input"
                  />
                </div>

                <div>
                  <Label htmlFor="brand_personality" className="text-base font-medium mb-2 block">
                    Brand Personality (Optional)
                  </Label>
                  <Input
                    id="brand_personality"
                    placeholder="e.g., Modern, trustworthy, innovative, playful"
                    value={formData.brand_personality}
                    onChange={(e) => setFormData({ ...formData, brand_personality: e.target.value })}
                    data-testid="brand-personality-input"
                  />
                </div>

                <div className="pt-4">
                  <Button
                    size="lg"
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-full md:w-auto"
                    data-testid="generate-brand-button"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Brand Identity
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          <div>
            <div className="mb-12">
              <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
                Your Brand Identity
              </h1>
              <p className="text-lg text-gray-600">
                Review and save your AI-generated brand identity.
              </p>
            </div>

            {generatedBrand && (
              <div className="space-y-8">
                {/* Brand Name & Manifesto */}
                <Card className="p-8">
                  <div className="text-center mb-8">
                    <h2 className="font-serif text-5xl font-bold mb-4" data-testid="generated-brand-name">
                      {generatedBrand.name}
                    </h2>
                    <p className="text-2xl text-gray-600 font-serif italic" data-testid="generated-manifesto">
                      {generatedBrand.manifesto}
                    </p>
                  </div>

                  <div className="border-t border-border pt-6">
                    <h3 className="font-medium text-lg mb-3">Brand Voice</h3>
                    <p className="text-gray-600" data-testid="generated-brand-voice">{generatedBrand.brand_voice}</p>
                  </div>
                </Card>

                {/* Color Palette */}
                <Card className="p-8">
                  <h3 className="font-medium text-lg mb-6">Color Palette</h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {generatedBrand.colors?.map((color, i) => (
                      <div key={i} className="space-y-3" data-testid={`color-${i}`}>
                        <div
                          className="w-full h-24 rounded-md border border-border"
                          style={{ backgroundColor: color.hex }}
                        />
                        <div>
                          <p className="font-mono text-sm font-medium">{color.hex}</p>
                          <p className="text-xs text-gray-600">{color.name}</p>
                          <p className="text-xs text-gray-500 mt-1">{color.usage}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Typography */}
                <Card className="p-8">
                  <h3 className="font-medium text-lg mb-6">Typography System</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Heading Font</p>
                      <p className="text-3xl font-bold" data-testid="heading-font">{generatedBrand.typography?.heading}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Body Font</p>
                      <p className="text-xl" data-testid="body-font">{generatedBrand.typography?.body}</p>
                    </div>
                    <div className="pt-4 border-t border-border">
                      <p className="text-sm text-gray-600">{generatedBrand.typography?.rationale}</p>
                    </div>
                  </div>
                </Card>

                {/* Brand Values */}
                {generatedBrand.values && generatedBrand.values.length > 0 && (
                  <Card className="p-8">
                    <h3 className="font-medium text-lg mb-6">Core Values</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {generatedBrand.values.map((value, i) => (
                        <div key={i} className="p-4 bg-secondary rounded-md" data-testid={`value-${i}`}>
                          <p className="font-medium text-center">{value}</p>
                        </div>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Actions */}
                <div className="flex gap-4 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    data-testid="regenerate-button"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Regenerate
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={loading}
                    data-testid="save-brand-button"
                  >
                    {loading ? "Saving..." : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Brand
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BrandGenerator;