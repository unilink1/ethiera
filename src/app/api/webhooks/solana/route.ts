import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const SOLANA_WEBHOOK_SECRET = process.env.SOLANA_WEBHOOK_SECRET;

interface SolanaWebhookPayload {
  txSignature: string;
  userId: string;
  planId?: string;
  amount: number;
  confirmed: boolean;
}

/**
 * Placeholder: Verify a Solana transaction on-chain.
 * In production, query a Solana RPC endpoint to verify the transaction.
 */
async function verifyTransactionOnChain(
  txSignature: string
): Promise<{ verified: boolean; amount: number }> {
  // TODO: Implement actual Solana RPC verification
  // const connection = new Connection(process.env.SOLANA_RPC_URL!);
  // const tx = await connection.getTransaction(txSignature, { commitment: "confirmed" });
  // Verify recipient, amount, token, etc.

  if (!txSignature || txSignature.length < 32) {
    return { verified: false, amount: 0 };
  }

  // Placeholder: assume verified for webhook-delivered transactions
  return { verified: true, amount: 0 };
}

export async function POST(request: NextRequest) {
  try {
    // Verify webhook secret
    const authHeader = request.headers.get("authorization");
    if (
      SOLANA_WEBHOOK_SECRET &&
      authHeader !== `Bearer ${SOLANA_WEBHOOK_SECRET}`
    ) {
      return NextResponse.json(
        { error: "Invalid webhook authorization" },
        { status: 401 }
      );
    }

    const payload: SolanaWebhookPayload = await request.json();

    if (!payload.txSignature || !payload.userId) {
      return NextResponse.json(
        { error: "Missing txSignature or userId" },
        { status: 400 }
      );
    }

    // Verify transaction on-chain
    const { verified } = await verifyTransactionOnChain(payload.txSignature);

    if (!verified) {
      return NextResponse.json(
        { error: "Transaction verification failed" },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();
    const planId = payload.planId ?? "formations-base";

    // Record payment
    await supabase.from("payments").insert({
      user_id: payload.userId,
      amount: payload.amount,
      currency: "SOL",
      method: "sol",
      crypto_tx_hash: payload.txSignature,
      status: "completed",
      plan: planId,
    });

    // Update user subscription
    await supabase
      .from("profiles")
      .update({
        subscription_plan: planId,
        subscription_status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", payload.userId);

    return NextResponse.json({ received: true, verified: true });
  } catch (error) {
    console.error("Solana webhook error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}
