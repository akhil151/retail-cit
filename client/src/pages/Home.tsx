import { useState } from "react";
import { Search, TrendingDown, TrendingUp, AlertCircle, ShoppingCart, Zap, Activity, BarChart2, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from "recharts";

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
    explanation: "Analysis indicates high price sensitivity for premium audio in the current market. Amazon holds the lowest competitor price at $348.00. By pricing at $345.00, we trigger 'lowest price' psychological thresholds, capturing deal-seeking volume. Flipkart and Croma show higher pricing, indicating room to undercut without triggering an immediate race to the bottom.",
    competitors: [
      { store: "Amazon", price: 348.00, url: "#", inStock: true },
      { store: "Flipkart", price: 355.00, url: "#", inStock: true },
      { store: "Croma", price: 360.00, url: "#", inStock: true },
      { store: "Best Buy", price: 398.00, url: "#", inStock: false },
    ]
  },
  "default": {
    productName: "Generic Product Analysis",
    lowestPrice: 89.99,
    highestPrice: 129.99,
    recommendedPrice: 94.99,
    strategy: "Value-based Premium",
    explanation: "Competitors cluster heavily around $89.99 (Amazon) and $95.00 (Flipkart). Setting the recommended price at $94.99 positions the product slightly above the lowest tier. This avoids the perception of 'cheap' quality while remaining highly competitive against Croma ($110) and premium retailers ($129.99).",
    competitors: [
      { store: "Amazon", price: 89.99, url: "#", inStock: true },
      { store: "Flipkart", price: 95.00, url: "#", inStock: false },
      { store: "Croma", price: 110.00, url: "#", inStock: true },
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
    
    // Completely offline simulation sequence
    const sequence = [
      { p: 20, text: "Searching local mock database..." },
      { p: 40, text: "Retrieving prices from Amazon, Flipkart, Croma..." },
      { p: 65, text: "Applying local heuristic analysis..." },
      { p: 85, text: "Generating competitive strategy..." },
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
          data.productName = query;
        }
        setResult(data);
      }
    }, 600);
  };

  // Prepare chart data if result exists
  const chartData = result ? [
    ...result.competitors.map(c => ({
      name: c.store,
      price: c.price,
      isRecommended: false
    })),
    {
      name: "Our Price",
      price: result.recommendedPrice,
      isRecommended: true
    }
  ].sort((a, b) => a.price - b.price) : [];

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full text-center space-y-4 pt-12 pb-6"
      >
        <div className="inline-flex items-center justify-center p-2 bg-primary/10 rounded-full mb-4">
          <Activity className="w-5 h-5 text-primary mr-2" />
          <span className="text-primary font-medium text-sm">Local Mockup Mode</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter">
          Retail Price <span className="text-gradient">Intelligence</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
          Fast, local competitor tracking and AI strategy simulation.
        </p>
      </motion.div>

      {/* Search Input */}
      <motion.form 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSearch}
        className="w-full max-w-3xl relative"
      >
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary/50 to-blue-500/50 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative flex flex-col sm:flex-row items-center bg-card border border-white/10 rounded-xl overflow-hidden shadow-2xl">
            <div className="pl-4 text-muted-foreground hidden sm:block">
              <Search className="w-6 h-6" />
            </div>
            <Input 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Sony WH-1000XM5, iPhone 15..." 
              className="border-0 focus-visible:ring-0 text-lg py-6 bg-transparent h-16 rounded-none placeholder:text-muted-foreground/50 w-full"
              disabled={isAnalyzing}
            />
            <Button 
              type="submit" 
              disabled={isAnalyzing || !query.trim()}
              className="h-16 w-full sm:w-auto rounded-none px-8 text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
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
            className="w-full grid grid-cols-1 lg:grid-cols-3 gap-6 pt-8 pb-16"
          >
            
            {/* Top Level Metrics */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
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
                  <CardDescription className="text-primary font-medium">Recommended Price</CardDescription>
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
            <Card className="lg:col-span-2 glass-panel">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center text-2xl">
                      <BarChart2 className="w-6 h-6 mr-2 text-primary" />
                      Strategic Analysis
                    </CardTitle>
                    <CardDescription className="text-base mt-1">{result.productName}</CardDescription>
                  </div>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-sm py-1">
                    {result.strategy}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-black/20 p-6 rounded-xl border border-white/5 leading-relaxed text-lg text-muted-foreground">
                  {result.explanation}
                </div>
                
                {/* Price Visualization Chart */}
                <div className="h-[250px] w-full mt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                      <XAxis 
                        dataKey="name" 
                        stroke="#888" 
                        tick={{fill: '#888'}} 
                        axisLine={false} 
                        tickLine={false}
                      />
                      <YAxis 
                        stroke="#888" 
                        tick={{fill: '#888'}} 
                        axisLine={false} 
                        tickLine={false}
                        domain={['auto', 'auto']}
                        tickFormatter={(value) => `$${value}`}
                      />
                      <RechartsTooltip 
                        cursor={{fill: 'rgba(255,255,255,0.05)'}}
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#333', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                        formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
                      />
                      <Bar dataKey="price" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.isRecommended ? '#00ffa6' : '#3b82f6'} 
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-200">
                  <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                  <p className="text-sm">Running purely locally with mocked data. No external APIs or paid services are currently being used.</p>
                </div>
              </CardContent>
            </Card>

            {/* Competitor Table Breakdown */}
            <Card className="glass-panel flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Competitor Intelligence
                </CardTitle>
                <CardDescription>Live snapshot of market players</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 px-2 sm:px-6">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/5 hover:bg-transparent">
                      <TableHead className="text-muted-foreground">Retailer</TableHead>
                      <TableHead className="text-right text-muted-foreground">Price</TableHead>
                      <TableHead className="text-center text-muted-foreground">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.competitors.map((comp, i) => (
                      <TableRow key={i} className="border-white/5 hover:bg-white/5 transition-colors">
                        <TableCell className="font-medium">
                          {comp.store}
                        </TableCell>
                        <TableCell className="text-right font-display font-bold">
                          ${comp.price.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-center">
                          {comp.inStock ? (
                            <div className="flex items-center justify-center text-green-400 text-sm">
                              <CheckCircle2 className="w-4 h-4 mr-1" />
                            </div>
                          ) : (
                            <div className="flex items-center justify-center text-red-400 text-sm">
                              <XCircle className="w-4 h-4 mr-1" />
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
