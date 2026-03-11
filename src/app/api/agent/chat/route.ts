import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { decrypt } from "@/lib/crypto/encrypt";
import { proxyLLMRequest, type ChatMessage } from "@/lib/agent/proxy";
import { SYSTEM_PROMPT, getSystemPromptWithModifier } from "@/lib/agent/system-prompt";
import { determineLevel, getSystemPromptModifier } from "@/lib/agent/level-adapter";

const ACTIVE_STATUSES = ["active", "trialing"];

export async function POST(request: NextRequest) {
  try {
    // Rate limiting header check
    const rateLimitRemaining = request.headers.get("x-ratelimit-remaining");
    if (rateLimitRemaining !== null && parseInt(rateLimitRemaining, 10) <= 0) {
      return NextResponse.json(
        { error: "Limite de requetes atteinte. Reessaie plus tard." },
        { status: 429 }
      );
    }

    // Verify user authentication
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Non authentifie. Connecte-toi pour utiliser l'agent." },
        { status: 401 }
      );
    }

    // Fetch profile and verify subscription
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("subscription_plan, subscription_status, encrypted_api_key")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "Profil introuvable." },
        { status: 404 }
      );
    }

    // Check active subscription
    if (!ACTIVE_STATUSES.includes(profile.subscription_status)) {
      return NextResponse.json(
        { error: "Abonnement inactif. Active ton abonnement pour utiliser l'agent." },
        { status: 403 }
      );
    }

    // Check API key
    if (!profile.encrypted_api_key) {
      return NextResponse.json(
        { error: "Cle API non configuree. Configure-la dans les parametres de ton compte." },
        { status: 400 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { messages } = body as { messages?: ChatMessage[] };

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages requis." },
        { status: 400 }
      );
    }

    // Decrypt API key (never log it)
    let apiKey: string;
    try {
      apiKey = await decrypt(profile.encrypted_api_key);
    } catch {
      return NextResponse.json(
        { error: "Impossible de dechiffrer la cle API. Reconfigure-la dans les parametres." },
        { status: 500 }
      );
    }

    // Determine user level based on completed formations
    const { count: formationCount } = await supabase
      .from("user_progress")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("completed", true);

    const level = determineLevel(formationCount ?? 0);
    const modifier = getSystemPromptModifier(level);
    const systemPrompt = getSystemPromptWithModifier(modifier);

    // Build messages with system prompt
    const fullMessages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...messages,
    ];

    // Proxy to LLM
    const result = await proxyLLMRequest(apiKey, fullMessages);

    // Clear apiKey from memory
    apiKey = "";

    return NextResponse.json({
      content: result.content,
      usage: result.usage,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erreur interne du serveur.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
