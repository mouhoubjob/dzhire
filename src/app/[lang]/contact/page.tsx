import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/ui/PageHero";
import { alternates, langFromParams } from "@/i18n/config";

type Props = { params: Promise<{ lang: string }> };

const C = {
  en: {
    metaTitle: "Contact Us",
    metaDescription: "Questions, feedback or partnership ideas? Contact the DZHire team.",
    eyebrow: "Contact",
    title: "We'd love to hear from you",
    description: "Questions about your CV, feedback on DZHire or partnership ideas — send us a message.",
    support: "Support",
    supportText: "We usually reply within 2 business days.",
    privacy: "Privacy requests",
    privacyText:
      "Logged-in users can delete documents and their account from the dashboard. For anything else, use this form and choose “Privacy” as the subject.",
  },
  fr: {
    metaTitle: "Nous contacter",
    metaDescription: "Une question, un avis ou une idée de partenariat ? Contactez l'équipe DZHire.",
    eyebrow: "Contact",
    title: "Nous serions ravis d'avoir de vos nouvelles",
    description: "Une question sur votre CV, un avis sur DZHire ou une idée de partenariat — envoyez-nous un message.",
    support: "Assistance",
    supportText: "Nous répondons généralement sous 2 jours ouvrés.",
    privacy: "Demandes liées à la confidentialité",
    privacyText:
      "Les utilisateurs connectés peuvent supprimer leurs documents et leur compte depuis le tableau de bord. Pour toute autre demande, utilisez ce formulaire avec l'objet « Confidentialité ».",
  },
  ar: {
    metaTitle: "اتصل بنا",
    metaDescription: "لديك سؤال أو ملاحظة أو فكرة شراكة؟ تواصل مع فريق DZHire.",
    eyebrow: "اتصل بنا",
    title: "يسعدنا أن نسمع منك",
    description: "أرسل إلينا سؤالك عن سيرتك الذاتية، أو رأيك في DZHire، أو فكرة شراكة.",
    support: "المساعدة",
    supportText: "نرد عادةً خلال يومي عمل.",
    privacy: "طلبات الخصوصية",
    privacyText: "يمكنك حذف ملفاتك وحسابك من صفحة «حسابي». ولأي طلب آخر، استعمل هذه الاستمارة واكتب «الخصوصية» في خانة الموضوع.",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  return { title: C[lang].metaTitle, description: C[lang].metaDescription, alternates: alternates(lang, "/contact") };
}

const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export default async function ContactPage({ params }: Props) {
  const lang = await langFromParams(params);
  const c = C[lang];
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <MessageSquare className="h-3.5 w-3.5" /> {c.eyebrow}
          </>
        }
        title={c.title}
        description={c.description}
      />
      <section className="container-page grid max-w-5xl gap-8 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="font-bold">{c.support}</h2>
            <p className="mt-2 text-sm text-muted">{c.supportText}</p>
            {EMAIL && (
              <a href={`mailto:${EMAIL}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline">
                <Mail className="h-4 w-4" /> {EMAIL}
              </a>
            )}
          </div>
          <div className="card p-6">
            <h2 className="font-bold">{c.privacy}</h2>
            <p className="mt-2 text-sm text-muted">{c.privacyText}</p>
          </div>
        </div>
        <ContactForm fallbackEmail={EMAIL} />
      </section>
    </>
  );
}
