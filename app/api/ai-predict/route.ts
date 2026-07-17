import { NextResponse } from "next/server";
import type { Market } from "@/src/domain/entities";
import { getPrediction } from "@/src/application/get-prediction";
import { getPredictionServices } from "@/src/infrastructure/container";

export async function POST(request: Request) {
  try {
    const market = (await request.json()) as Market;

    if (!market?.question || !Array.isArray(market.outcomes) || market.outcomes.length === 0) {
      return NextResponse.json({ error: "Invalid market payload." }, { status: 400 });
    }

    const prediction = await getPrediction(getPredictionServices(), market);
    return NextResponse.json(prediction);
  } catch (error) {
    console.error("AI predict route error:", error);
    return NextResponse.json(
      { error: "Failed to generate a prediction." },
      { status: 502 }
    );
  }
}