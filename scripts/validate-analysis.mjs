import { readFile } from "node:fs/promises";

const benchmarkPath = new URL("../analysis/brand-benchmark.csv", import.meta.url);
const channelPath = new URL("../analysis/channel-scorecard.csv", import.meta.url);

const parseRows = (text) =>
  text
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => line.split(","));

const benchmarkText = await readFile(benchmarkPath, "utf8");
const channelText = await readFile(channelPath, "utf8");

const brands = parseRows(benchmarkText);
if (brands.length !== 5) {
  throw new Error(`Expected 5 benchmark brands; found ${brands.length}.`);
}

const expectedBrands = ["Bewakoof", "The Souled Store", "Snitch", "Rare Rabbit", "Bonkers Corner"];
for (const brand of expectedBrands) {
  if (!benchmarkText.includes(brand)) {
    throw new Error(`Missing benchmark brand: ${brand}.`);
  }
}

const channelRows = parseRows(channelText);
if (channelRows.length !== 6) {
  throw new Error(`Expected 6 acquisition channels; found ${channelRows.length}.`);
}

const weights = [30, 25, 20, 15, 10];
for (const row of channelRows) {
  const [channel, ...values] = row;
  const scores = values.slice(0, 5).map(Number);
  const publishedScore = Number(values[5]);

  if (scores.some((score) => score < 1 || score > 5 || !Number.isInteger(score))) {
    throw new Error(`${channel} contains a criterion score outside the 1–5 scale.`);
  }

  const calculatedScore = Math.round(
    scores.reduce((total, score, index) => total + score * weights[index], 0) / 5,
  );

  if (calculatedScore !== publishedScore) {
    throw new Error(`${channel}: published ${publishedScore}, calculated ${calculatedScore}.`);
  }
}

console.log("PASS: 5-brand benchmark and 6-channel weighted scorecard reconcile.");
