// Women's US shoe size distribution (based on research)
export const SHOE_SIZE_MEAN = 8.5;
export const SHOE_SIZE_STD_DEV = 1.5;

// Standard normal distribution probability density function
export function normalPDF(x: number, mean: number = 0, stdDev: number = 1): number {
  const exponent = -0.5 * Math.pow((x - mean) / stdDev, 2);
  return (1 / (stdDev * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);
}

// Approximate inverse of the standard normal CDF (probit function)
// Using rational approximation - accurate to about 4 decimal places
export function inverseNormalCDF(p: number): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;

  // Rational approximation coefficients
  const a = [
    -3.969683028665376e1,
    2.209460984245205e2,
    -2.759285104469687e2,
    1.383577518672690e2,
    -3.066479806614716e1,
    2.506628277459239e0,
  ];
  const b = [
    -5.447609879822406e1,
    1.615858368580409e2,
    -1.556989798598866e2,
    6.680131188771972e1,
    -1.328068155288572e1,
  ];
  const c = [
    -7.784894002430293e-3,
    -3.223964580411365e-1,
    -2.400758277161838e0,
    -2.549732539343734e0,
    4.374664141464968e0,
    2.938163982698783e0,
  ];
  const d = [
    7.784695709041462e-3,
    3.224671290700398e-1,
    2.445134137142996e0,
    3.754408661907416e0,
  ];

  const pLow = 0.02425;
  const pHigh = 1 - pLow;

  let q: number, r: number;

  if (p < pLow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  } else if (p <= pHigh) {
    q = p - 0.5;
    r = q * q;
    return (
      ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
    );
  } else {
    q = Math.sqrt(-2 * Math.log(1 - p));
    return (
      -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
}

export interface CinderellaStats {
  maidenCount: number;
  requiredPercentileLow: number; // For tiny feet scenario
  requiredPercentileHigh: number; // For big feet scenario
  zScoreLow: number;
  zScoreHigh: number;
  minShoeSize: number; // Tiny Cinderella
  maxShoeSize: number; // Giant Cinderella
  oddsDescription: string;
}

export function calculateCinderellaStats(maidenCount: number): CinderellaStats {
  // To be unique among N maidens, Cinderella needs to be in the 1/N tail
  const probability = 1 / maidenCount;

  // Z-scores for both tails
  const zScoreLow = inverseNormalCDF(probability);
  const zScoreHigh = inverseNormalCDF(1 - probability);

  // Convert to actual shoe sizes
  const minShoeSize = SHOE_SIZE_MEAN + zScoreLow * SHOE_SIZE_STD_DEV;
  const maxShoeSize = SHOE_SIZE_MEAN + zScoreHigh * SHOE_SIZE_STD_DEV;

  // Percentiles
  const requiredPercentileLow = probability * 100;
  const requiredPercentileHigh = (1 - probability) * 100;

  // Fun odds description
  let oddsDescription: string;
  if (maidenCount <= 10) {
    oddsDescription = "Pretty normal, honestly. Your glass slipper game is weak.";
  } else if (maidenCount <= 100) {
    oddsDescription = "Unusual feet, but not unheard of. The prince might need to check a few doors.";
  } else if (maidenCount <= 1000) {
    oddsDescription = "Now we're talking! Cinderella's feet are officially weird.";
  } else if (maidenCount <= 10000) {
    oddsDescription = "Her feet are so unique, podiatrists write papers about them.";
  } else if (maidenCount <= 100000) {
    oddsDescription = "Shoe stores don't carry her size. She has to special order from a fairy godmother.";
  } else {
    oddsDescription = "Her feet are a statistical miracle. Scientists are baffled. Shoe museums want them.";
  }

  return {
    maidenCount,
    requiredPercentileLow,
    requiredPercentileHigh,
    zScoreLow,
    zScoreHigh,
    minShoeSize,
    maxShoeSize,
    oddsDescription,
  };
}

// Generate data points for the normal distribution curve
export function generateDistributionData(
  highlightMin?: number,
  highlightMax?: number
): Array<{ x: number; y: number; highlight: boolean }> {
  const data: Array<{ x: number; y: number; highlight: boolean }> = [];

  // Generate from size 2 to 15 (covers ~4 standard deviations)
  for (let size = 2; size <= 15; size += 0.1) {
    const y = normalPDF(size, SHOE_SIZE_MEAN, SHOE_SIZE_STD_DEV);
    const highlight =
      (highlightMin !== undefined && size <= highlightMin) ||
      (highlightMax !== undefined && size >= highlightMax);
    data.push({ x: Math.round(size * 10) / 10, y, highlight });
  }

  return data;
}
