import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

export default async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
      }
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }

  try {
    const { access_token, location_id } = await req.json();
    if (!access_token || !location_id) {
      return new Response(JSON.stringify({ error: "Missing access_token or location_id" }), {
        status: 400,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      });
    }

    // Fetch performance data for the location
    const res = await fetch(`https://businessprofileperformance.googleapis.com/v1/${location_id}/searches?daily_range.start_date.year=2024&daily_range.start_date.month=1&daily_range.start_date.day=1&daily_range.end_date.year=2024&daily_range.end_date.month=7&daily_range.end_date.day=31`, {
      headers: { Authorization: `Bearer ${access_token}` },
    });
    const data = await res.json();

    return new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
    });
  }
};