import { processSessionTranscript } from '../lib/ai/processSessionTranscript';

async function testPnLCalculation() {
  console.log('Testing P&L Calculation...');

  // Test transcript with buy and sell prices
  const testTranscript = `
    I entered AAPL long at 150.25 with a stop loss at 148.00 and take profit at 155.00.
    I closed the AAPL trade at 152.50 for a nice profit.
    I went short on TSLA at 220.30 with stop at 225.00 and target at 210.00.
    I covered the TSLA short at 215.75.
  `;

  try {
    const result = await processSessionTranscript(testTranscript);

    console.log('Session Processing Result:');
    console.log('Trades found:', result.extractedData.trades?.length || 0);

    result.extractedData.trades?.forEach((trade, index) => {
      console.log(`Trade ${index + 1}:`, {
        ticker: trade.ticker,
        action: trade.action,
        buyPrice: trade.buyPrice,
        sellPrice: trade.sellPrice,
        pnl: trade.pnl
      });
    });

    // Calculate total P&L
    const totalPnL = result.extractedData.trades?.reduce((sum, trade) => sum + (trade.pnl || 0), 0) || 0;
    console.log('Total P&L:', totalPnL);

    console.log('Test completed successfully!');
  } catch (error) {
    console.error('Test failed:', error);
  }
}

testPnLCalculation();