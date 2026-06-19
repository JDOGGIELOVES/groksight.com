interface ContentSectionProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function ContentSection({ title, subtitle, children, className = '', id }: ContentSectionProps) {
  return (
    <section id={id} className={`max-w-4xl mx-auto px-5 py-10 md:py-14 ${className}`}>
      {title && (
        <header className="mb-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-white mb-2">{title}</h2>
          {subtitle && <p className="text-white/55 leading-relaxed">{subtitle}</p>}
        </header>
      )}
      {children}
    </section>
  );
}