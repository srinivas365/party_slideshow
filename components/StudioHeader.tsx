type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
};

export default function StudioHeader({ eyebrow, title, subtitle }: Props) {
  return (
    <header className="mb-10 w-full max-w-2xl text-center">
      <div className="spotlight-carpet-stripe mb-6 mx-auto max-w-xs rounded-full" />
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[var(--studio-gold)]">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight text-[var(--studio-cream)] sm:text-5xl">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-4 text-base leading-relaxed text-[var(--studio-muted)] sm:text-lg">
          {subtitle}
        </p>
      ) : null}
      <div className="spotlight-carpet-stripe mt-8 mx-auto max-w-[12rem] rounded-full opacity-60" />
    </header>
  );
}