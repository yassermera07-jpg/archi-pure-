
"use client";

import { useState, type FormEvent } from "react";

type Language = "fr" | "en" | "ar";

const formTranslations = {
  fr: {
    name: "Votre nom",
    namePlaceholder: "Entrez votre nom",
    email: "Adresse e-mail",
    emailPlaceholder: "exemple@email.com",
    subject: "Sujet",
    subjectPlaceholder: "Objet de votre message",
    message: "Votre message",
    messagePlaceholder: "Parlez-nous de votre projet...",
    send: "Envoyer le message",
    sending: "Envoi en cours...",
    success: "Votre message a été envoyé avec succès. Merci de nous avoir contactés !",
    error: "Une erreur est survenue. Veuillez réessayer.",
    required: "Veuillez remplir tous les champs.",
  },
  en: {
    name: "Your name",
    namePlaceholder: "Enter your name",
    email: "Email address",
    emailPlaceholder: "example@email.com",
    subject: "Subject",
    subjectPlaceholder: "Subject of your message",
    message: "Your message",
    messagePlaceholder: "Tell us about your project...",
    send: "Send message",
    sending: "Sending...",
    success: "Your message has been sent successfully. Thank you for contacting us!",
    error: "Something went wrong. Please try again.",
    required: "Please complete all fields.",
  },
  ar: {
    name: "الاسم",
    namePlaceholder: "أدخل اسمك",
    email: "البريد الإلكتروني",
    emailPlaceholder: "example@email.com",
    subject: "الموضوع",
    subjectPlaceholder: "موضوع رسالتك",
    message: "رسالتك",
    messagePlaceholder: "أخبرنا عن مشروعك...",
    send: "إرسال الرسالة",
    sending: "جارٍ الإرسال...",
    success: "تم إرسال رسالتك بنجاح. شكراً لتواصلك معنا!",
    error: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    required: "يرجى ملء جميع الحقول.",
  },
};

export default function ContactForm({
  language,
}: {
  language: Language;
}) {
  const t = formTranslations[language];
  const isArabic = language === "ar";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"success" | "error" | "">("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
      setStatus("error");
      return;
    }

    setLoading(true);
    setStatus("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          website,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Contact form submission failed");
      }

      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
      setStatus("success");
    } catch (error) {
      console.error("Contact form error:", error);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="contact-form-row">
        <div className="contact-form-field">
          <label htmlFor="contact-name">{t.name}</label>
          <input
            id="contact-name"
            type="text"
            name="name"
            autoComplete="name"
            placeholder={t.namePlaceholder}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setStatus("");
            }}
            maxLength={100}
            required
          />
        </div>

        <div className="contact-form-field">
          <label htmlFor="contact-email">{t.email}</label>
          <input
            id="contact-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setStatus("");
            }}
            maxLength={254}
            required
          />
        </div>
      </div>

      <div className="contact-form-field">
        <label htmlFor="contact-subject">{t.subject}</label>
        <input
          id="contact-subject"
          type="text"
          name="subject"
          placeholder={t.subjectPlaceholder}
          value={subject}
          onChange={(event) => {
            setSubject(event.target.value);
            setStatus("");
          }}
          maxLength={150}
          required
        />
      </div>

      <div className="contact-form-field">
        <label htmlFor="contact-message">{t.message}</label>
        <textarea
          id="contact-message"
          name="message"
          placeholder={t.messagePlaceholder}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setStatus("");
          }}
          rows={6}
          maxLength={5000}
          required
        />
      </div>

      <div
        className="contact-honeypot"
        aria-hidden="true"
      >
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
        />
      </div>

      <button
        type="submit"
        className="primary-button contact-submit"
        disabled={loading}
      >
        {loading ? t.sending : t.send} {!loading && "↗"}
      </button>

      {status === "success" && (
        <p className="contact-form-status contact-form-success" role="status">
          {t.success}
        </p>
      )}

      {status === "error" && (
        <p className="contact-form-status contact-form-error" role="alert">
          {t.error}
        </p>
      )}

      <style jsx>{`
        .contact-form {
          width: 100%;
          max-width: 760px;
          margin: 45px auto 0;
          text-align: start;
        }

        .contact-form-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
        }

        .contact-form-field {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 24px;
        }

        .contact-form-field label {
          color: var(--dark);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.4px;
        }

        .contact-form-field input,
        .contact-form-field textarea {
          width: 100%;
          padding: 15px 0;
          border: 0;
          border-bottom: 1px solid var(--line);
          border-radius: 0;
          outline: none;
          background: transparent;
          color: var(--dark);
          font-family: inherit;
          font-size: 13px;
          transition: border-color 0.3s ease;
        }

        .contact-form-field textarea {
          min-height: 130px;
          resize: vertical;
          line-height: 1.8;
        }

        .contact-form-field input::placeholder,
        .contact-form-field textarea::placeholder {
          color: var(--muted);
          opacity: 0.8;
        }

        .contact-form-field input:focus,
        .contact-form-field textarea:focus {
          border-color: var(--gold);
        }

        .contact-submit {
          margin-top: 5px;
          cursor: pointer;
        }

        .contact-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .contact-form-status {
          margin-top: 22px;
          font-size: 12px;
          line-height: 1.8;
        }

        .contact-form-success {
          color: #477a55;
        }

        .contact-form-error {
          color: #b44b43;
        }

        .contact-honeypot {
          position: absolute;
          left: -10000px;
          width: 1px;
          height: 1px;
          overflow: hidden;
        }

        @media (max-width: 600px) {
          .contact-form-row {
            grid-template-columns: 1fr;
            gap: 0;
          }
        }
      `}</style>
    </form>
  );
}
