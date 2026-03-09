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

type MarketAlert = {
  type: string;
  description: string;
  action: string;
  severity: "info" | "warning" | "destructive";
};

type AnalysisResult = {
  productName: string;
  lowestPrice: number;
  highestPrice: number;
  recommendedPrice: number;
  strategy: string;
  explanation: string;
  competitors: CompetitorPrice[];
  alerts: MarketAlert[];
};

type PriceMap = {
  Amazon: number;
  Flipkart: number;
  Croma: number;
  Walmart: number;
};

const calculate_market_alerts = (competitors: CompetitorPrice[], recommendedPrice: number): MarketAlert[] => {
  const alerts: MarketAlert[] = [];
  const prices = competitors.map(c => c.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  const marketRange = (maxPrice - minPrice) / minPrice;

  // 1. Price Drop Alert: If a competitor price is more than 10% lower than others (using avg as baseline for "others")
  competitors.forEach(c => {
    const otherCompetitors = competitors.filter(other => other.store !== c.store);
    const otherAvg = otherCompetitors.reduce((a, b) => a + b, 0) / otherCompetitors.length;
    if (c.price < otherAvg * 0.9) {
      alerts.push({
        type: "Price Drop Alert",
        description: `${c.store} price is significantly lower than competitors.`,
        action: "Lower price to remain competitive.",
        severity: "warning"
      });
    }
  });

  // 2. Market Volatility Alert: If the market range exceeds 30%
  if (marketRange > 0.3) {
    alerts.push({
      type: "Market Volatility Alert",
      description: `Wide price variance (${Math.round(marketRange * 100)}%) detected across retailers.`,
      action: "Monitor market closely for further shifts.",
      severity: "destructive"
    });
  }

  // 3. New Lowest Price Recommendation
  if (recommendedPrice < minPrice) {
    alerts.push({
      type: "Strategic Position Alert",
      description: "Opportunity to establish a new market-low price point.",
      action: "Execute immediate price adjustment to capture lead.",
      severity: "info"
    });
  }

  return alerts;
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

// Strategy Agent Decision Logic
const decide_pricing_strategy = (competitors: CompetitorPrice[]) => {
  const prices = competitors.map(c => c.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;
  const priceGap = maxPrice - minPrice;
  const relativeGap = priceGap / minPrice;

  // 1. Aggressive Capture: If there's a large price gap (> 25%)
  if (relativeGap > 0.25) {
    const recommended = minPrice * 0.85; // 15% lower than min
    return {
      name: "Aggressive Capture",
      price: recommended,
      reasoning: `A significant price variation of ${Math.round(relativeGap * 100)}% detected. We recommend an aggressive 15% undercut of the market low ($${minPrice}) to rapidly capture dominant market share while competitors remain over-indexed on margin.`
    };
  }

  // 2. Undercut Strategy: If market is tight but competitive
  if (relativeGap < 0.10) {
    const recommended = minPrice - (minPrice * 0.02); // 2% lower
    return {
      name: "Undercut Strategy",
      price: recommended,
      reasoning: `Market prices are highly clustered within a 10% range. To win on price-comparison engines without sacrificing excessive margin, we recommend a surgical 2% undercut of ${competitors.find(c => c.price === minPrice)?.store || 'the lowest competitor'}.`
    };
  }

  // 3. Value-Based Premium: If competing with premium retailers
  if (competitors.some(c => c.store === "Croma" || c.store === "Apple Store")) {
    const recommended = minPrice * 1.05; // 5% above min
    return {
      name: "Value-Based Premium",
      price: recommended,
      reasoning: `Presence of premium retailers like Croma allows for value-based positioning. Pricing 5% above the absolute market floor ($${minPrice}) maintains a high-quality brand perception while still offering significant savings over top-tier retailers.`
    };
  }

  // 4. Market Match: Default cluster strategy
  return {
    name: "Market Match",
    price: avgPrice,
    reasoning: `Standard market clustering observed. Matching the average market price of $${avgPrice.toFixed(2)} balances volume and margin, ensuring we remain a viable option for the majority of active shoppers.`
  };
};

export default function Home() {
  const [query, setQuery] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      toast({ title: "Please enter a product name", variant: "destructive" });
      return;
    }

    setIsAnalyzing(true);
    setResult(null);
    setProgress(0);

    const sequence = [
      { p: 20, text: "Searching local mock database..." },
      { p: 40, text: "Retrieving prices from Amazon, Flipkart, Croma..." },
      { p: 65, text: "Consulting Retail Strategy Agent..." },
      { p: 85, text: "Evaluating competitive landscape..." },
      { p: 100, text: "Finalizing recommendation..." }
    ];

    let currentStep = 0;
    const controller = new AbortController();

    const interval = setInterval(() => {
      if (currentStep < sequence.length) {
        setProgress(sequence[currentStep].p);
        setStatusText(sequence[currentStep].text);
        currentStep++;
      } else {
        clearInterval(interval);
      }
    }, 600);

    try {
      const response = await fetch("/api/competitor-prices", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productName: query }),
        signal: controller.signal,
      });

      const data = (await response.json()) as PriceMap;

      const baseCompetitors: CompetitorPrice[] = [
        {
          store: "Amazon",
          price: data.Amazon,
          url: `https://www.amazon.in/s?k=${encodeURIComponent(query)}`,
          inStock: true,
        },
        {
          store: "Flipkart",
          price: data.Flipkart,
          url: `https://www.flipkart.com/search?q=${encodeURIComponent(query)}`,
          inStock: true,
        },
        {
          store: "Croma",
          price: data.Croma,
          url: `https://www.croma.com/search/?text=${encodeURIComponent(query)}`,
          inStock: true,
        },
        {
          store: "Walmart",
          price: data.Walmart,
          url: `https://www.walmart.com/search?q=${encodeURIComponent(query)}`,
          inStock: true,
        },
      ];

      const strategy = decide_pricing_strategy(baseCompetitors);
      const alerts = calculate_market_alerts(baseCompetitors, strategy.price);

      setResult({
        productName: query,
        lowestPrice: Math.min(...baseCompetitors.map((c) => c.price)),
        highestPrice: Math.max(...baseCompetitors.map((c) => c.price)),
        recommendedPrice: strategy.price,
        strategy: strategy.name,
        explanation: strategy.reasoning,
        competitors: baseCompetitors,
        alerts,
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Unable to fetch live prices",
        description: "Falling back to internal strategy logic.",
        variant: "destructive",
      });
    } finally {
      clearInterval(interval);
      setIsAnalyzing(false);
    }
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
            
            {/* Strategy Agent Output */}
            <div className="lg:col-span-3">
              <Card className="glass-panel border-t-4 border-t-primary overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                  <Activity className="w-32 h-32" />
                </div>
                <CardHeader className="pb-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-primary text-primary-foreground font-bold tracking-wider px-3">AGENT DECISION</Badge>
                        <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Execution Layer Active</span>
                      </div>
                      <CardTitle className="text-3xl font-display flex items-center pt-2">
                        Strategy: <span className="text-primary ml-2">{result.strategy}</span>
                      </CardTitle>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground uppercase font-semibold">Recommended Price</p>
                      <p className="text-5xl font-display text-primary font-bold">${result.recommendedPrice.toFixed(2)}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-6 relative">
                    <div className="absolute -top-3 left-6 px-2 bg-background border border-primary/20 text-[10px] font-bold text-primary rounded uppercase">Reasoning Engine</div>
                    <p className="text-lg leading-relaxed italic text-foreground/90">
                      "{result.explanation}"
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Level Metrics */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="glass-panel border-l-4 border-l-blue-500">
                <CardHeader className="pb-2">
                  <CardDescription>Market Range (Low - High)</CardDescription>
                  <CardTitle className="text-4xl font-display flex items-center">
                    ${result.lowestPrice.toFixed(2)} - ${result.highestPrice.toFixed(2)}
                    <TrendingDown className="w-5 h-5 ml-2 text-blue-500" />
                  </CardTitle>
                </CardHeader>
              </Card>

              <Card className="glass-panel border-l-4 border-l-orange-500">
                <CardHeader className="pb-2">
                  <CardDescription>Competitive Intensity</CardDescription>
                  <CardTitle className="text-4xl font-display flex items-center">
                    {result.competitors.length} Active Nodes
                    <Activity className="w-5 h-5 ml-2 text-orange-500" />
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>

            {/* AI Strategy Analysis (Visualization) */}
            <Card className="lg:col-span-2 glass-panel">
              <CardHeader>
                <CardTitle className="flex items-center text-2xl">
                  <BarChart2 className="w-6 h-6 mr-2 text-primary" />
                  Market Position Map
                </CardTitle>
                <CardDescription className="text-base mt-1">{result.productName}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Price Visualization Chart */}
                <div className="h-[300px] w-full mt-4">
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

            {/* Market Alert Engine */}
            <Card className="lg:col-span-3 glass-panel border-l-4 border-l-primary overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-6 h-6 text-primary" />
                  <CardTitle className="text-2xl font-display">Market Alert Engine</CardTitle>
                </div>
                <CardDescription>Real-time anomaly detection and strategic responses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {result.alerts.length > 0 ? (
                    result.alerts.map((alert, i) => (
                      <motion.div 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`p-4 rounded-xl border ${
                          alert.severity === 'destructive' ? 'bg-red-500/10 border-red-500/20' :
                          alert.severity === 'warning' ? 'bg-orange-500/10 border-orange-500/20' :
                          'bg-blue-500/10 border-blue-500/20'
                        }`}
                      >
                        <div className="flex flex-col h-full space-y-2">
                          <div className="flex items-center justify-between">
                            <span className={`text-xs font-bold uppercase tracking-wider ${
                              alert.severity === 'destructive' ? 'text-red-400' :
                              alert.severity === 'warning' ? 'text-orange-400' :
                              'text-blue-400'
                            }`}>
                              {alert.type}
                            </span>
                            <Zap className={`w-3 h-3 ${
                              alert.severity === 'destructive' ? 'text-red-400' :
                              alert.severity === 'warning' ? 'text-orange-400' :
                              'text-blue-400'
                            }`} />
                          </div>
                          <div className="space-y-1">
                            <p className="text-sm font-semibold text-foreground">Description</p>
                            <p className="text-sm text-muted-foreground">{alert.description}</p>
                          </div>
                          <div className="pt-2 mt-auto border-t border-white/5">
                            <p className="text-sm font-semibold text-primary">Recommended Action</p>
                            <p className="text-sm italic text-foreground/80">{alert.action}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="lg:col-span-3 py-8 text-center text-muted-foreground italic">
                      No significant market anomalies detected at this time.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
