import { useState, useMemo, useRef, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  calculateCinderellaStats,
  generateDistributionData,
  SHOE_SIZE_MEAN,
} from "@/lib/statistics";

const PRESETS = [
  { label: "Small Ball", value: 50 },
  { label: "Royal Gala", value: 200 },
  { label: "Kingdom", value: 10000 },
  { label: "Empire", value: 100000 },
];

function App() {
  const [maidenCount, setMaidenCount] = useState(200);
  const [sliderValue, setSliderValue] = useState([Math.log10(200)]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSliderChange = useCallback((value: number[]) => {
    setSliderValue(value);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      setMaidenCount(Math.round(Math.pow(10, value[0])));
    }, 50);
  }, []);

  const stats = useMemo(
    () => calculateCinderellaStats(maidenCount),
    [maidenCount]
  );

  const chartData = useMemo(
    () => generateDistributionData(stats.minShoeSize, stats.maxShoeSize),
    [stats.minShoeSize, stats.maxShoeSize]
  );

  const formatShoeSize = (size: number) => {
    if (size < 1) return "Fairy";
    if (size > 20) return "Giant";
    return size.toFixed(1);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-indigo-100 via-pink-50 to-amber-50 px-4 py-6 overflow-auto">
      {/* Sparkles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute text-yellow-300/50 animate-pulse"
            style={{
              left: `${10 + (i * 6) % 80}%`,
              top: `${5 + (i * 7) % 90}%`,
              animationDelay: `${i * 0.3}s`,
              fontSize: `${10 + (i % 3) * 4}px`,
            }}
          >
            ✦
          </div>
        ))}
      </div>

      <div className="max-w-md mx-auto space-y-4 relative z-10">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500">
            ✨ The Glass Slipper Problem ✨
          </h1>
          <p className="text-xs text-purple-500 italic mt-1">
            How unique must Cinderella's feet be?
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-white/70 backdrop-blur rounded-2xl p-4 shadow-lg border border-pink-200/50">
          <div className="text-center mb-2">
            <span className="text-xs text-purple-500 font-serif">Maidens at the Ball</span>
            <div className="text-4xl font-serif font-bold text-purple-600 mt-1">
              {maidenCount.toLocaleString()}
            </div>
          </div>

          <Slider
            value={sliderValue}
            onValueChange={handleSliderChange}
            min={1}
            max={6}
            step={0.01}
            className="my-4"
          />

          <div className="grid grid-cols-4 gap-2">
            {PRESETS.map((preset) => (
              <Button
                key={preset.value}
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMaidenCount(preset.value);
                  setSliderValue([Math.log10(preset.value)]);
                }}
                className={`text-xs px-2 py-1 h-auto font-serif ${
                  maidenCount === preset.value
                    ? "bg-gradient-to-r from-pink-400 to-purple-400 text-white"
                    : "bg-white/60 text-purple-600"
                }`}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Results - Side by Side */}
        <div className="grid grid-cols-2 gap-3">
          {/* Tiny */}
          <div className="bg-gradient-to-br from-sky-100 to-cyan-50 rounded-2xl p-3 shadow-lg border border-cyan-200/50 text-center">
            <div className="text-xs text-cyan-600 font-serif mb-1">Tiny Princess</div>
            <div className="text-3xl font-serif font-bold text-cyan-600">
              {formatShoeSize(stats.minShoeSize)}
            </div>
            <div className="text-[10px] text-cyan-500 mt-1">
              {stats.zScoreLow.toFixed(1)}σ below avg
            </div>
          </div>

          {/* Large */}
          <div className="bg-gradient-to-br from-amber-100 to-orange-50 rounded-2xl p-3 shadow-lg border border-amber-200/50 text-center">
            <div className="text-xs text-amber-600 font-serif mb-1">Tall Queen</div>
            <div className="text-3xl font-serif font-bold text-amber-600">
              {formatShoeSize(stats.maxShoeSize)}
            </div>
            <div className="text-[10px] text-amber-500 mt-1">
              +{stats.zScoreHigh.toFixed(1)}σ above avg
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white/70 backdrop-blur rounded-2xl p-3 shadow-lg border border-pink-200/50">
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="magicGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c084fc" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#f472b6" stopOpacity={0.2} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="x"
                  tick={{ fontSize: 9, fill: "#7c3aed" }}
                  tickLine={false}
                  axisLine={{ stroke: "#ddd6fe" }}
                  interval="preserveStartEnd"
                />
                <YAxis hide />
                <Area
                  type="monotone"
                  dataKey="y"
                  stroke="#a855f7"
                  strokeWidth={2}
                  fill="url(#magicGradient)"
                />
                <ReferenceLine x={SHOE_SIZE_MEAN} stroke="#9333ea" strokeDasharray="3 3" />
                {stats.minShoeSize > 2 && (
                  <ReferenceLine x={Math.round(stats.minShoeSize * 10) / 10} stroke="#06b6d4" strokeWidth={2} />
                )}
                {stats.maxShoeSize < 15 && (
                  <ReferenceLine x={Math.round(stats.maxShoeSize * 10) / 10} stroke="#f59e0b" strokeWidth={2} />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="text-center text-[10px] text-purple-400 mt-1">
            US Shoe Size Distribution (avg: 8.5)
          </div>
        </div>

        {/* Verdict */}
        <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-4 shadow-lg border border-purple-200/50">
          <p className="text-center text-sm text-purple-700 font-serif italic">
            "{stats.oddsDescription}"
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-[10px] text-purple-300 pb-2">
          Made with ✨ & math
        </p>
      </div>
    </div>
  );
}

export default App;
