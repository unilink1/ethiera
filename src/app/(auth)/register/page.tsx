"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(1, "Le nom complet est requis")
      .min(2, "Le nom doit contenir au moins 2 caractères"),
    email: z
      .string()
      .min(1, "L'email est requis")
      .email("Adresse email invalide"),
    password: z
      .string()
      .min(1, "Le mot de passe est requis")
      .min(8, "Le mot de passe doit contenir au moins 8 caractères")
      .regex(
        /[A-Z]/,
        "Le mot de passe doit contenir au moins une majuscule"
      )
      .regex(
        /[0-9]/,
        "Le mot de passe doit contenir au moins un chiffre"
      ),
    confirmPassword: z.string().min(1, "Veuillez confirmer le mot de passe"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(data: RegisterForm) {
    setError(null);
    const supabase = createClient();

    const { error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
        },
      },
    });

    if (authError) {
      if (authError.message.includes("already registered")) {
        setError("Un compte existe déjà avec cet email");
      } else {
        setError("Une erreur est survenue. Veuillez réessayer.");
      }
      return;
    }

    setSuccess(true);
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="rounded-2xl border border-[#2A2A2A] bg-[#111111]/80 p-8 text-center shadow-2xl backdrop-blur-xl">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#D4A532]/10">
            <svg
              className="h-8 w-8 text-[#D4A532]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h2 className="mb-2 font-display text-xl font-bold text-white">
            Vérifiez votre email
          </h2>
          <p className="mb-6 text-sm text-[#A0A0A0]">
            Un lien de confirmation a été envoyé à votre adresse email.
            Cliquez dessus pour activer votre compte.
          </p>
          <Link
            href="/login"
            className="inline-block rounded-lg bg-[#D4A532] px-6 py-2.5 font-semibold text-[#0A0A0A] transition-all hover:bg-[#E8C547]"
          >
            Retour à la connexion
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full max-w-md"
    >
      <div className="rounded-2xl border border-[#2A2A2A] bg-[#111111]/80 p-8 shadow-2xl backdrop-blur-xl">
        <h1 className="mb-2 text-center font-display text-2xl font-bold text-white">
          Créer un compte
        </h1>
        <p className="mb-8 text-center text-sm text-[#A0A0A0]">
          Rejoignez ETHIERA et commencez votre formation
        </p>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label
              htmlFor="fullName"
              className="mb-1.5 block text-sm font-medium text-[#A0A0A0]"
            >
              Nom complet
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              placeholder="Jean Dupont"
              {...register("fullName")}
              className="w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-4 py-3 text-white placeholder-[#666666] transition-colors focus:border-[#D4A532] focus:outline-none focus:ring-1 focus:ring-[#D4A532]"
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-red-400">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-[#A0A0A0]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="vous@exemple.com"
              {...register("email")}
              className="w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-4 py-3 text-white placeholder-[#666666] transition-colors focus:border-[#D4A532] focus:outline-none focus:ring-1 focus:ring-[#D4A532]"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-[#A0A0A0]"
            >
              Mot de passe
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                {...register("password")}
                className="w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-4 py-3 pr-12 text-white placeholder-[#666666] transition-colors focus:border-[#D4A532] focus:outline-none focus:ring-1 focus:ring-[#D4A532]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] transition-colors hover:text-[#A0A0A0]"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1.5 text-xs text-red-400">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-sm font-medium text-[#A0A0A0]"
            >
              Confirmer le mot de passe
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                {...register("confirmPassword")}
                className="w-full rounded-lg border border-[#2A2A2A] bg-[#0A0A0A] px-4 py-3 pr-12 text-white placeholder-[#666666] transition-colors focus:border-[#D4A532] focus:outline-none focus:ring-1 focus:ring-[#D4A532]"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] transition-colors hover:text-[#A0A0A0]"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs text-red-400">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D4A532] px-4 py-3 font-semibold text-[#0A0A0A] transition-all hover:bg-[#E8C547] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Création en cours…
              </>
            ) : (
              "Créer mon compte"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#A0A0A0]">
          Déjà un compte ?{" "}
          <Link
            href="/login"
            className="font-medium text-[#D4A532] transition-colors hover:text-[#E8C547]"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </motion.div>
  );
}
