import { useState, useEffect } from "react";
import { Search, TrendingDown, TrendingUp, AlertCircle, ShoppingCart, Zap, DollarSign, Activity, ChevronRight, BarChart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

type CompetitorPrice = {
  store: string;
  price: number;
  url: string;
  inStock: boolean;
};

type AnalysisResult = {
  productName: string;
  lowestPrice: number;
  highestPrice: number;
  recommendedPrice: number;
  strategy: string;
  explanation: string;
  competitors: CompetitorPrice[];
};

const mockDataMap: Record<string, AnalysisResult> = {
  "sony wh-1000xm5": {
    productName: "Sony WH-1000XM5 Wireless Headphones",
    lowestPrice: 348.00,
    highestPrice: 398.00,
    recommendedPrice: 345.00,
    strategy: "Penetration Pricing / Undercutting",
    explanation: "Amazon currently holds the lowest price at $348.00. To capture market share from price-sensitive shoppers while maintaining healthy margins, we recommend pricing slightly below the lowest competitor at $345.00. This triggers 'lowest price' psychological thresholds.",
    competitors: [
      { store: "Amazon", price: 348.00, url: "#", inStock: true },
      { store: "Flipkart", price: 355.00, url: "#", inStock: true },
      { store: "Best Buy", price: 398.00, url: "#", inStock: true },
    ]
  },
  "default": {
    productName: "Generic Product Analysis",
    lowestPrice: 89.99,
    highestPrice: 129.99,
    recommendedPrice: 94.99,
    strategy: "Value-based Pricing",
    explanation: "While competitors have priced this as low as $89.99, setting the price at $94.99 positions the product as a premium alternative without alienating average buyers. The $5 difference implies better service or shipping guarantees.",
    competitors: [
      { store: "Amazon", price: 89.99, url: "#", inStock: true },
      { store: "Flipkart", price: 95.00, url: "#", inStock: false },
      { store: "Walmart", price: 129.99, url: "#", inStock: true },
    ]
  }
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast({ title: "Please enter a product name", variant: "destructive" });
      return;
    }

    setIsAnalyzing(true);
    setResult(null);
    setProgress(0);
    
    // Simulation sequence
    const sequence = [
      { p: 15, text: "Connecting to retail APIs..." },
      { p: 35, text: "Scraping Amazon pricing data..." },
      { p: 50, text: "Fetching Flipkart competitor listings..." },
      { p: 70, text: "Normalizing price structures..." },
      { p: 85, text: "Running LLM strategy analysis..." },
      { p: 100, text: "Finalizing recommendation..." }
    ];

    let currentStep = 0;
    
    const interval = setInterval(() => {
      if (currentStep < sequence.length) {
        setProgress(sequence[currentStep].p);
        setStatusText(sequence[currentStep].text);
        currentStep++;
      } else {
        clearInterval(interval);
        setIsAnalyzing(false);
        const dataKey = query.toLowerCase().includes("sony") ? "sony wh-1000xm5" : "default";
        const data = { ...mockDataMap[dataKey] };
        if (dataKey === "default") {
          data.productName = query; // Use their query as the product name
        }
        setResult(data);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full text-center space-y-4 pt-12 pb-6"
      >
        <div className="inline-flex items-center justify-center p-2 bg-primary/10 rounded-full mb-4">
          <Activity className="w-5 h-5 text-primary mr-2" />
          <span className="text-primary font-medium text-sm">AI Agent V1.0.4</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter">
          Retail Price <span className="text-gradient">Intelligence</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Enter a product name to instantly analyze competitor pricing and generate an AI-driven optimal selling strategy.
        </p>
      </motion.div>

      {/* Search Input */}
      <motion.form 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSearch}
        className="w-full max-w-2xl relative"
      >
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-blue-500/50 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex items-center bg-card border border-white/10 rounded-xl overflow-hidden shadow-2xl">
            <div className="pl-4 text-muted-foreground">
              <Search className="w-6 h-6" />
            </div>
            <Input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Sony WH-1000XM5, iPhone 15 Pro..." 
              className="border-0 focus-visible:ring-0 text-lg py-6 bg-transparent h-16 rounded-none placeholder:text-muted-foreground/50"
              disabled={isAnalyzing}
            />
            <Button 
              type="submit" 
              disabled={isAnalyzing || !query.trim()}
              className="h-full rounded-none px-8 py-6 text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Analyze
            </Button>
          </div>
        </div>
      </motion.form>

      {/* Loading State */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="w-full max-w-2xl flex flex-col items-center justify-center py-12 space-y-6"
          >
            <div className="relative w-24 h-24 flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
              <Zap className="w-8 h-8 text-primary animate-pulse" />
            </div>
            <div className="w-full space-y-2 text-center">
              <p className="text-lg font-medium font-display animate-pulse">{statusText}</p>
              <Progress value={progress} className="h-2 w-full bg-white/5" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Dashboard */}
      <AnimatePresence>
        {result && !isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 pt-8"
          >
            
            {/* Top Level Metrics */}
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="glass-panel border-l-4 border-l-blue-500">
                <CardHeader className="pb-2">
                  <CardDescription>Market Lowest</CardDescription>
                  <CardTitle className="text-4xl font-display flex items-center">
                    ${result.lowestPrice.toFixed(2)}
                    <TrendingDown className="w-5 h-5 ml-2 text-blue-500" />
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card className="glass-panel border-l-4 border-l-primary relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <Zap className="w-24 h-24" />
                </div>
                <CardHeader className="pb-2 relative z-10">
                  <CardDescription className="text-primary font-medium">AI Recommended</CardDescription>
                  <CardTitle className="text-5xl font-display text-primary">
                    ${result.recommendedPrice.toFixed(2)}
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card className="glass-panel border-l-4 border-l-orange-500">
                <CardHeader className="pb-2">
                  <CardDescription>Market Highest</CardDescription>
                  <CardTitle className="text-4xl font-display flex items-center">
                    ${result.highestPrice.toFixed(2)}
                    <TrendingUp className="w-5 h-5 ml-2 text-orange-500" />
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* AI Strategy Analysis */}
            <Card className="md:col-span-2 glass-panel">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center text-2xl">
                      <BarChart className="w-6 h-6 mr-2 text-primary" />
                      Strategic Analysis
                    </CardTitle>
                    <CardDescription className="text-base mt-1">{result.productName}</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-sm py-1">
                    {result.strategy}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-black/20 p-6 rounded-xl border border-white/5 leading-relaxed text-lg text-muted-foreground">
                  {result.explanation}
                </div>
                
                <div className="mt-6 flex items-center p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-200">
                  <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                  <p className="text-sm">Recommendation is based on current mock data. In a production environment, this would utilize real-time APIs.</p>
                </div>
              </CardContent>
            </Card>

            {/* Competitor Breakdown */}
            <Card className="glass-panel flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Competitor Intel
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="space-y-4">
                  {result.competitors.map((comp, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-black/20 border border-white/5 hover:border-white/10 transition-colors">
                      <div>
                        <p className="font-semibold text-foreground">{comp.store}</p>
                        {comp.inStock ? (
                          <span className="text-xs text-green-400 flex items-center mt-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1.5"></div>
                            In Stock
                          </span>
                        ) : (
                          <span className="text-xs text-red-400 flex items-center mt-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-400 mr-1.5"></div>
                            Out of Stock
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-display font-bold text-xl">${comp.price.toFixed(2)}</p>
                        <a href={comp.url} className="text-xs flex items-center justify-end text-muted-foreground hover:text-primary mt-1 group">
                          View Listing <ChevronRight className="w-3 h-3 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
