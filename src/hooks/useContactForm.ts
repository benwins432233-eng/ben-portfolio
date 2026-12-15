import { useState } from "react";
import type { ContactFormData } from "@/types/contact";

const INITIAL_STATE: ContactFormData = {
  name: "",
  email: "",
  whatsapp: "",
  message: "",
  website: "",
};

export const useContactForm = () => {
  const [formData, setFormData] = useState<ContactFormData>(INITIAL_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (): Promise<boolean> => {
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        const message = json.error || "Une erreur est survenue lors de l'envoi.";
        setError(message);
        return false;
      }

      setFormData(INITIAL_STATE);
      return true;
    } catch {
      setError("Impossible d'envoyer le message pour le moment.");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return { formData, setFormData, submit, isSubmitting, error, setError };
};
