// src\app\contact\page.tsx
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ContactForm } from "@/components/ContactForm";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Contact" };

export default function Contact() {
  return (
    <>
      <Header actif="contact" />
      <main className="wrap page-simple">
        <h1>Contact</h1>
        <ContactForm dbUrl={SITE.firebaseDb} />
      </main>
      <Footer />
    </>
  );
}
