type HeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export function Header({ eyebrow, title, description }: HeaderProps) {
  return (
    <header className="space-y-4">
      <p className="font-mono text-xs uppercase tracking-[0.35em] text-accent">{eyebrow}</p>
      <div className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
          {title}
        </h1>
        <p className="max-w-3xl text-sm leading-6 text-muted md:text-base">{description}</p>
      </div>
    </header>
  );
}
