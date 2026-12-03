"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { contactFormSchema, type ContactFormValues } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";
import { useToast } from "@/components/ui/ToastProvider";

export function ContactForm() {
  const { toast } = useToast();
  const [turnstileToken, setTurnstileToken] = React.useState("");
  const [resetTurnstile, setResetTurnstile] = React.useState(0);
  const [submitted, setSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    if (!turnstileToken) {
      toast("Please complete the verification challenge before sending.", "error");
      return;
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, turnstileToken }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: { message?: string };
      } | null;

      if (!response.ok || !data?.ok) {
        throw new Error(data?.error?.message || "Unable to send your message right now.");
      }

      setSubmitted(true);
      reset();
      setResetTurnstile((n) => n + 1);
      toast("Message sent to the editorial office.", "success");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Failed to send message. Please email us directly.",
        "error"
      );
      setResetTurnstile((n) => n + 1);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-emerald-600/30 bg-emerald-50/50 p-6 text-center dark:bg-emerald-950/20">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
        <h3 className="mt-3 font-display text-xl font-bold text-[var(--navy)]">
          Thank you for your message
        </h3>
        <p className="mt-2 font-sans text-sm text-[var(--muted)]">
          We have received your enquiry and will respond as soon as possible.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => setSubmitted(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4 font-sans">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-[var(--ink)]">
            Your Name <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            {...register("name")}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-[var(--danger)]">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-[var(--ink)]">
            Email Address <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="contact-email"
            type="email"
            autoComplete="email"
            {...register("email")}
            className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-[var(--danger)]">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-sm font-medium text-[var(--ink)]">
          Subject <span className="text-[var(--danger)]">*</span>
        </label>
        <input
          id="contact-subject"
          type="text"
          {...register("subject")}
          className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
        />
        {errors.subject && (
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.subject.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-[var(--ink)]">
          Message <span className="text-[var(--danger)]">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={5}
          {...register("message")}
          className="mt-1.5 w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] p-3.5 text-sm text-[var(--ink)] focus:border-[var(--navy)] focus:outline-none"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-[var(--danger)]">{errors.message.message}</p>
        )}
      </div>

      <TurnstileWidget
        onVerify={(token) => setTurnstileToken(token)}
        onExpire={() => setTurnstileToken("")}
        resetTrigger={resetTurnstile}
      />

      <Button type="submit" variant="primary" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Sending...</span>
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>Send Message</span>
          </>
        )}
      </Button>
    </form>
  );
}
