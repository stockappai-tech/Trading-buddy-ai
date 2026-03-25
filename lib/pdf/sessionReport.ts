import jsPDF from 'jspdf';
import type { SessionProcessingResult } from '@/lib/voice/types';

interface DailyGoals {
  maxTrades: number;
  profitTarget: number;
}

interface SessionReportData extends SessionProcessingResult {
  dailyGoals?: DailyGoals;
}

export function generateSessionReportPDF(sessionResult: SessionReportData): void {
  const doc = new jsPDF();

  // Title
  doc.setFontSize(20);
  doc.text('Trading Session Report', 20, 30);

  // Date
  doc.setFontSize(12);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 45);

  let yPosition = 65;

  // Daily Goals (if provided)
  if (sessionResult.dailyGoals && (sessionResult.dailyGoals.maxTrades > 0 || sessionResult.dailyGoals.profitTarget > 0)) {
    doc.setFontSize(14);
    doc.text('Daily Goals:', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    if (sessionResult.dailyGoals.maxTrades > 0) {
      doc.text(`Max Trades: ${sessionResult.dailyGoals.maxTrades}`, 30, yPosition);
      yPosition += 8;
    }
    if (sessionResult.dailyGoals.profitTarget > 0) {
      doc.text(`Profit Target: $${sessionResult.dailyGoals.profitTarget.toFixed(2)}`, 30, yPosition);
      yPosition += 8;
    }
    yPosition += 5;
  }

  // Goals vs Actual (if goals were set)
  if (sessionResult.dailyGoals && (sessionResult.dailyGoals.maxTrades > 0 || sessionResult.dailyGoals.profitTarget > 0)) {
    // Calculate actual results
    const actualTrades = sessionResult.extractedData.trades?.length || 0;
    const actualPnL = calculateActualPnL(sessionResult.extractedData.trades);

    doc.setFontSize(14);
    doc.text('Goals vs Actual:', 20, yPosition);
    yPosition += 10;

    doc.setFontSize(10);
    if (sessionResult.dailyGoals.maxTrades > 0) {
      const metTrades = actualTrades <= sessionResult.dailyGoals.maxTrades;
      doc.text(`Max Trades: ${actualTrades}/${sessionResult.dailyGoals.maxTrades} ${metTrades ? '(✓ Met)' : '(✗ Exceeded)'}`, 30, yPosition);
      yPosition += 8;
    }
    if (sessionResult.dailyGoals.profitTarget > 0) {
      const metProfit = actualPnL >= sessionResult.dailyGoals.profitTarget;
      doc.text(`Profit Target: $${actualPnL.toFixed(2)}/$${sessionResult.dailyGoals.profitTarget.toFixed(2)} ${metProfit ? '(✓ Achieved)' : '(✗ Missed)'}`, 30, yPosition);
      yPosition += 8;
    }
    yPosition += 5;
  }

  // Transcript
  doc.setFontSize(14);
  doc.text('Session Transcript:', 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  const transcriptLines = doc.splitTextToSize(sessionResult.transcript, 170);
  doc.text(transcriptLines, 20, yPosition);
  yPosition += transcriptLines.length * 5 + 10;

  // Check if we need a new page
  if (yPosition > 250) {
    doc.addPage();
    yPosition = 30;
  }

  // Extracted Data
  doc.setFontSize(14);
  doc.text('Extracted Trading Data:', 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  if (sessionResult.extractedData.trades && sessionResult.extractedData.trades.length > 0) {
    doc.text('Trades:', 20, yPosition);
    yPosition += 8;

    sessionResult.extractedData.trades.forEach((trade, index) => {
      let tradeText = `${index + 1}. ${trade.ticker || 'Unknown'} - ${trade.action || 'Unknown'}`;
      if (trade.buyPrice) {
        tradeText += ` Buy: $${trade.buyPrice}`;
      }
      if (trade.sellPrice) {
        tradeText += ` Sell: $${trade.sellPrice}`;
      }
      if (trade.pnl !== undefined) {
        tradeText += ` P&L: ${trade.pnl >= 0 ? '+' : ''}$${trade.pnl.toFixed(2)}`;
      } else if (trade.price) {
        tradeText += ` at $${trade.price}`;
      }
      doc.text(tradeText, 30, yPosition);
      yPosition += 6;

      if (trade.stopLoss) {
        doc.text(`   Stop Loss: $${trade.stopLoss}`, 30, yPosition);
        yPosition += 6;
      }
      if (trade.takeProfit) {
        doc.text(`   Take Profit: $${trade.takeProfit}`, 30, yPosition);
        yPosition += 6;
      }
    });
  }

  if (sessionResult.extractedData.emotions && sessionResult.extractedData.emotions.length > 0) {
    yPosition += 5;
    doc.text('Emotions:', 20, yPosition);
    yPosition += 8;
    doc.text(sessionResult.extractedData.emotions.join(', '), 30, yPosition);
    yPosition += 6;
  }

  // Check for new page
  if (yPosition > 200) {
    doc.addPage();
    yPosition = 30;
  }

  // Summary
  doc.setFontSize(14);
  doc.text('Session Summary:', 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(sessionResult.summary, 170);
  doc.text(summaryLines, 20, yPosition);
  yPosition += summaryLines.length * 5 + 10;

  // Conclusions
  if (yPosition > 200) {
    doc.addPage();
    yPosition = 30;
  }

  doc.setFontSize(14);
  doc.text('Actionable Conclusions:', 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  sessionResult.conclusions.forEach((conclusion, index) => {
    const conclusionLines = doc.splitTextToSize(`${index + 1}. ${conclusion}`, 170);
    doc.text(conclusionLines, 20, yPosition);
    yPosition += conclusionLines.length * 5 + 2;
  });

  // Save the PDF
  doc.save(`trading-session-${new Date().toISOString().split('T')[0]}.pdf`);
}

// Helper function to calculate actual PnL from trade data
function calculateActualPnL(trades?: Array<{
  ticker?: string;
  action?: string;
  price?: number;
  buyPrice?: number;
  sellPrice?: number;
  stopLoss?: number;
  takeProfit?: number;
  pnl?: number;
}>): number {
  if (!trades || trades.length === 0) return 0;

  // Sum up the P&L from all completed trades
  const totalPnL = trades.reduce((sum, trade) => {
    return sum + (trade.pnl || 0);
  }, 0);

  return Math.round(totalPnL * 100) / 100; // Round to 2 decimal places
}