import { NextResponse } from "next/server";
import { searchMarkets } from "@/src/application/search-markets";
import { getMarketRepository } from "@/src/infrastructure/container";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query") ?? "";
  const offset = Math.max(0, Number.parseInt(searchParams.get("offset") ?? "0", 10) || 0);

  try {
    const markets = await searchMarkets(getMarketRepository(), query, offset);
    return NextResponse.json(markets);
  } catch (error) {
    console.error("Markets route error:", error);
    return NextResponse.json(
      { error: "Failed to load markets from Polymarket." },
      { status: 502 }
    );
  }
}