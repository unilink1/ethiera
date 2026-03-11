import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { webcrypto } from "node:crypto";

const BTCPAY_WEBHOOK_SECRET = process.env.BTCPAY_WEBHOOK_SECRET!;

/**
 * Verifies the BTCPay webhook signature (HMAC-SHA256).
 */
async function verifyBTCPaySignature(
  body: string,
  signature: string
): Promise<boolean> {
  try {
    const encoder = new TextEncoder();
    const key = await webcrypto.subtle.importKey(
      "raw",
      encoder.encode(BTCPAY_WEBHOOK_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signatureBuffer = await webcrypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(body)
    );
    const expectedSignature = `sha256=${Buffer.from(signatureBuffer).toString("hex")}`;
    return signature === expectedSignature;
  } catch {
    return false;
  }
}

interface BTCPayWebhookPayload {
  type: string;
  invoiceId: string;
  metadata?: {
    userId?: string;
    planId?: string;
    orderId?: string;
  };
  payment?: {
    value: number;
    currency: string;
    txHash?: string;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("btcpay-sig") ?? "";

    // Verify webhook signature
    const isValid = await verifyBTCPaySignature(body, signature);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid webhook signature" },
        { status: 401 }
      );
    }

    const payload: BTCPayWebhookPayload = JSON.parse(body);
    const supabase = createAdminClient();

    // Handle payment confirmed events
    if (
      payload.type === "InvoicePaymentSettled" ||
      payload.type === "InvoiceProcessing"
    ) {
      const userId = payload.metadata?.userId;
      const planId = payload.metadata?.planId ?? "formations-base";

      if (!userId) {
        return NextResponse.json(
          { error: "Missing userId in metadata" },
          { status: 400 }
        );
      }

      // Record the payment
      await supabase.from("payments").insert({
        user_id: userId,
        amount: payload.payment?.value ?? 0,
        currency: payload.payment?.currency ?? "BTC",
        method: "btc",
        crypto_tx_hash: payload.payment?.txHash ?? null,
        status: payload.type === "InvoicePaymentSettled" ? "completed" : "pending",
        plan: planId,
      });

      // Update user subscription on settled payment
      if (payload.type === "InvoicePaymentSettled") {
        await supabase
          .from("profiles")
          .update({
            subscription_plan: planId,
            subscription_status: "active",
            updated_at: new Date().toISOString(),
          })
          .eq("id", userId);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("BTCPay webhook error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}
