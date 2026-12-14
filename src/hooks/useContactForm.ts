import { useState } from "react";
import type { ContactFormData } from "@/types/contact";
import { getPortfolioState, savePortfolioState } from "@/lib/portfolioStore";

const INITIAL_STATE: ContactFormData = {
    name: "",
    email: "",
    whatsapp: "",
    message: "",
};

export const useContactForm = () => {
    const [formData, setFormData] = useState(INITIAL_STATE);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const submit = async () => {
        setIsSubmitting(true);

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });

            if (!res.ok) throw new Error("Erreur d’envoi");

            setFormData(INITIAL_STATE);
            const state = getPortfolioState();
            savePortfolioState({
                ...state,
                messages: [
                    {
                        id: crypto.randomUUID(),
                        name: formData.name,
                        email: formData.email,
                        whatsapp: formData.whatsapp,
                        message: formData.message,
                        status: "non lu",
                        createdAt: new Date().toISOString(),
                    },
                    ...state.messages,
                ],
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return { formData, setFormData, submit, isSubmitting };
};