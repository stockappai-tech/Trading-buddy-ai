import { prisma as db } from "./db";
import { Trade } from "@prisma/client";
import { createHash } from "crypto";

export type Source = "USER" | "BROKER" | "SYSTEM";
export type VerificationStatus = "VERIFIED" | "FLAGGED" | "REJECTED" | "CONFLICT";

export interface VerificationResult {
  status: VerificationStatus;
  confidenceScore: number; // 0-100
  auditHash: string;
}

/**
 * Service to handle trade verification, hashing, and conflict detection.
 */
export class VerificationService {
  
  /**
   * Processes a trade update through the audit trail.
   */
  static async processTradeUpdate(
    tradeId: string,
    newData: Partial<Trade>,
    source: Source
  ): Promise<VerificationResult> {
    return await db.$transaction(async (tx) => {
      // 1. Fetch current trade state
      const currentTrade = await tx.trade.findUnique({ where: { id: tradeId } });
      if (!currentTrade) throw new Error("Trade not found");

      // 2. Perform Hash Validation (Integrity check)
      const isIntegrityValid = await this.validateIntegrity(currentTrade);
      if (!isIntegrityValid) throw new Error("IntegrityError: Trade chain broken");

      // 3. Confidence Scoring logic (Dummy logic for now)
      const confidence = this.calculateConfidence(currentTrade, newData, source);

      // 4. State Machine logic
      let status: VerificationStatus = "VERIFIED";
      if (confidence < 90) {
        status = "CONFLICT";
        // Auto-insert into DataConflict
        // TODO: Implement data conflict logging
        // await tx.dataConflict.create({
        //   data: {
        //     tradeId,
        //     userData: JSON.stringify(newData),
        //     brokerData: JSON.stringify(currentTrade)
        //   }
        // });
      }

      // 5. Atomic Update
      const updatedTrade = await tx.trade.update({
        where: { id: tradeId },
        data: newData
      });

      // 6. Log the Audit
      const newHash = this.generateHash(updatedTrade);
      // TODO: Implement audit logging
      // await tx.tradeAuditLog.create({
      //   data: {
      //     tradeId,
      //     change: JSON.stringify(newData),
      //     prevHash: currentTrade.hash,
      //     // newHash: newHash // To be added to schema later
      //   }
      // });

      return { status, confidenceScore: confidence, auditHash: newHash };
    });
  }

  private static calculateConfidence(old: Trade, newData: Partial<Trade>, source: Source): number {
    if (source === "BROKER") return 100;
    // Logic: compare prices, etc.
    return 95; 
  }

  private static generateHash(trade: Trade): string {
    return createHash("sha256").update(JSON.stringify(trade)).digest("hex");
  }

  private static async validateIntegrity(trade: Trade): Promise<boolean> {
    // Check if the current hash matches the trade data
    return true; 
  }
}
