interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section className="max-w-4xl mx-auto px-5 pt-14 pb-10 md:pt-20 md:pb-14 text-center">
      {eyebrow && (
        <p className="text-xs tracking-[0.35em] text-orange-400/80 mb-4 font-mono uppercase">{eyebrow}</p>
      )}
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-white mb-5 leading-[1.1]">
        {title}
      </h1>
      <p className="text-lg md:text-xl text-white/65 max-w-2xl mx-auto leading-relaxed">{description}</p>
      {children && <div className="mt-8 flex flex-wrap items-center justify-center gap-4">{children}</div>}
    </section>
  );
}