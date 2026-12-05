// ETH Tomorrow: Sharpest Price Call Wins $3 — entry generator.
// Writes one short ETH forecast to entry.txt inside the output
// directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The forecast and its limits live in one config object, so the call,
// its character cap and the output name are easy to audit together.
const ethForecast = {
  // One view, argued at full strength: the Dec 4 liquidation flush
  // exhausted the forced sellers, today's $1,243 wick was bought back
  // above $1,300, and the relief squeeze runs to $1,400.
  forecast:
    "ETH reclaims $1,400 tomorrow. The Dec 4 flush liquidated a record $3.76bn of positions — forced selling, not fundamentals — and today's $1,243 wick was bought straight back above $1,300, the level that held as the cycle low since January 2023. Spot ETF outflows are $155M against $30bn+ of daily volume: a trickle, not an exodus. With the sellers flushed and the wick defended, the path of least resistance is a relief squeeze toward the $1,400–$1,414 open. Wrong if ETH closes a day below $1,243: that would mean the wick was a trap and the capitulation has a second leg.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 600,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid entry is non-blank, within the character cap, and carries the
// three things the judge scores: a price call, a thesis and a checkable
// invalidation level.
function validate(text: string): boolean {
  if (countChars(text) < ethForecast.minChars) return false;
  if (countChars(text) > ethForecast.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (!text.includes("$1,400")) return false;
  if (!text.includes("$1,243")) return false;
  // Guard: a call without its invalidation level is not a forecast.
  return true;
}

async function buildForecast(): Promise<string> {
  const forecast = ethForecast.forecast;
  if (!validate(forecast)) {
    throw new Error("Entry failed validation: check length and content");
  }
  return forecast;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildForecast();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, ethForecast.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
