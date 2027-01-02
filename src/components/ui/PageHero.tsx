import { Reveal } from "./motion";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative -mt-16 overflow-hidden pt-16">
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-b from-fresh/25 to-transparent blur-3xl" />
      <div className="container-page pt-14 pb-10 text-center sm:pt-20">
        <Reveal>
          <span className="eyebrow">{eyebrow}</span>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-[1.08] sm:text-5xl lg:text-6xl">{title}</h1>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">{description}</p>
        </Reveal>
        {children && <Reveal delay={0.15}>{children}</Reveal>}
      </div>
    </section>
  );
}

export function SeoBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="container-page mt-24" aria-labelledby={title.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase()}>
      <div className="mx-auto max-w-3xl">
        <h2 id={title.replace(/[^\p{L}\p{N}]+/gu, "-").toLowerCase()} className="text-2xl font-extrabold sm:text-3xl">
          {title}
        </h2>
        <div className="prose-dz mt-5 space-y-4 leading-relaxed text-muted [&_h3]:mt-8 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-gold [&_li]:ms-5 [&_li]:list-disc [&_strong]:text-ink">
          {children}
        </div>
      </div>
    </section>
  );
}
