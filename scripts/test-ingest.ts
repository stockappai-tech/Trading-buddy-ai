async function runTestIngest() {
  const payload = {
    tradeId: "d0a8-4bbd-8959-1234abcd5678", // Mock Trade ID
    data: {
      ticker: "AAPL",
      side: "long",
      actualEntry: 145.20,
      sharesFilled: 10,
      exitReason: "planned"
    },
    source: "USER"
  };

  try {
    const response = await fetch('http://localhost:3001/api/trades/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    console.log("Truth Engine Result:", JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Ingestion Test Failed:", error);
  }
}

runTestIngest();
