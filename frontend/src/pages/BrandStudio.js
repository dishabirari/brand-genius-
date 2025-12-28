import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Upload, Sparkles, FileText, Download } from "lucide-react";
import { toast } from "sonner";

const BrandStudio = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [brands, setBrands] = useState([]);
  const [documentData, setDocumentData] = useState({
    title: "",
    content: "",
    brand_id: ""
  });
  const [document, setDocument] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [formattedContent, setFormattedContent] = useState(null);

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await axios.get("/brands");
      setBrands(response.data);
    } catch (error) {
      toast.error("Failed to load brands");
    }
  };

  const handleUpload = async () => {
    if (!documentData.title || !documentData.content) {
      toast.error("Please provide a title and content");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post("/documents/upload", documentData);
      setDocument({ id: response.data.id, ...documentData });
      toast.success("Document uploaded successfully!");
      
      // Auto-analyze
      await analyzeDocument(response.data.id);
    } catch (error) {
      toast.error("Failed to upload document");
      setLoading(false);
    }
  };

  const analyzeDocument = async (docId) => {
    try {
      const response = await axios.post(`/documents/${docId}/analyze`);
      setAnalysis(response.data);
      setStep(2);
      toast.success("Document analyzed!");
    } catch (error) {
      toast.error("Failed to analyze document");
    } finally {
      setLoading(false);
    }
  };

  const handleFormat = async () => {
    if (!document) return;

    setLoading(true);
    try {
      const response = await axios.post(`/documents/${document.id}/format`);
      setFormattedContent(response.data.formatted_content);
      setStep(3);
      toast.success("Document formatted successfully!");
    } catch (error) {
      toast.error("Failed to format document");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!formattedContent) return;

    const blob = new Blob([formattedContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${documentData.title || 'document'}.html`;
    a.click();
    toast.success("Document exported!");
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
          <div className="font-serif text-2xl font-bold">Brand Studio</div>
          <div className="w-32"></div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 md:px-12 py-12">
        {step === 1 ? (
          <div>
            <div className="mb-12">
              <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
                Format Your Document
              </h1>
              <p className="text-lg text-gray-600">
                Upload your content and apply professional formatting with your brand identity.
              </p>
            </div>

            <Card className="p-8 md:p-12">
              <div className="space-y-8">
                <div>
                  <Label htmlFor="title" className="text-base font-medium mb-2 block">
                    Document Title *
                  </Label>
                  <Input
                    id="title"
                    placeholder="e.g., Product Whitepaper, Marketing Proposal"
                    value={documentData.title}
                    onChange={(e) => setDocumentData({ ...documentData, title: e.target.value })}
                    data-testid="document-title-input"
                  />
                </div>

                <div>
                  <Label htmlFor="brand" className="text-base font-medium mb-2 block">
                    Select Brand (Optional)
                  </Label>
                  <Select
                    value={documentData.brand_id}
                    onValueChange={(value) => setDocumentData({ ...documentData, brand_id: value })}
                  >
                    <SelectTrigger data-testid="brand-select">
                      <SelectValue placeholder="Choose a brand identity" />
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-gray-500 mt-2">
                    Apply brand styling to your document
                  </p>
                </div>

                <div>
                  <Label htmlFor="content" className="text-base font-medium mb-2 block">
                    Document Content *
                  </Label>
                  <Textarea
                    id="content"
                    placeholder="Paste your document content here..."
                    value={documentData.content}
                    onChange={(e) => setDocumentData({ ...documentData, content: e.target.value })}
                    rows={15}
                    data-testid="document-content-input"
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Supports plain text, markdown, and basic HTML
                  </p>
                </div>

                <div className="pt-4">
                  <Button
                    size="lg"
                    onClick={handleUpload}
                    disabled={loading}
                    className="w-full md:w-auto"
                    data-testid="upload-document-button"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Analyze & Format
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        ) : step === 2 ? (
          <div>
            <div className="mb-12">
              <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
                Document Analysis
              </h1>
              <p className="text-lg text-gray-600">
                AI has analyzed your document structure and quality.
              </p>
            </div>

            {analysis && (
              <div className="space-y-8">
                <Card className="p-8">
                  <h3 className="font-medium text-lg mb-6">Document Structure</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Title</p>
                      <p className="font-medium" data-testid="analyzed-title">{analysis.structure?.title}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Word Count</p>
                        <p className="text-2xl font-bold" data-testid="word-count">{analysis.structure?.word_count}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Read Time</p>
                        <p className="text-2xl font-bold" data-testid="read-time">{analysis.structure?.estimated_read_time}</p>
                      </div>
                    </div>
                    {analysis.structure?.sections && analysis.structure.sections.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-600 mb-3">Sections Detected</p>
                        <div className="space-y-2">
                          {analysis.structure.sections.map((section, i) => (
                            <div key={i} className="p-3 bg-secondary rounded-md text-sm" data-testid={`section-${i}`}>
                              <span className="font-medium">{section.heading}</span>
                              <span className="text-gray-500 ml-2">({section.content_type})</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>

                <Card className="p-8">
                  <h3 className="font-medium text-lg mb-6">Content Quality</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Readability</span>
                      <span className="font-medium" data-testid="readability">{analysis.content_quality?.readability_score}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tone</span>
                      <span className="font-medium" data-testid="tone">{analysis.content_quality?.tone}</span>
                    </div>
                  </div>
                </Card>

                <div className="flex gap-4 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    data-testid="edit-content-button"
                  >
                    Edit Content
                  </Button>
                  <Button
                    onClick={handleFormat}
                    disabled={loading}
                    data-testid="apply-formatting-button"
                  >
                    {loading ? "Formatting..." : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Apply Formatting
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-12">
              <h1 className="font-serif text-4xl md:text-5xl font-semibold tracking-tight mb-4">
                Formatted Document
              </h1>
              <p className="text-lg text-gray-600">
                Your document has been professionally formatted.
              </p>
            </div>

            <Card className="p-8 mb-8">
              <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: formattedContent }} data-testid="formatted-preview" />
            </Card>

            <div className="flex gap-4 justify-end">
              <Button
                variant="outline"
                onClick={() => navigate("/dashboard")}
                data-testid="done-button"
              >
                Done
              </Button>
              <Button onClick={handleExport} data-testid="export-button">
                <Download className="h-4 w-4 mr-2" />
                Export HTML
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrandStudio;