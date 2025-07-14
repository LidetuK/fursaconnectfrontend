const corsHeaders = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

export default async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: corsHeaders,
    });
  }

  // Return static dummy data for testing
  const dummyData = {
    accounts: [
      { name: "accounts/123456789", accountName: "Test Business Account" }
    ],
    locations: {
      locations: [
        { name: "locations/1", title: "Test Location 1" },
        { name: "locations/2", title: "Test Location 2" }
      ]
    }
  };

  return new Response(JSON.stringify(dummyData), {
    status: 200,
    headers: corsHeaders,
  });
}; 