import { CREDENTIALS } from '../data/credentials';
import { SectionHeader } from '../components/ui/SectionHeader';

export function CredentialsSection() {
  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="relative border-t border-grid bg-surface/40 py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <SectionHeader
          index="06"
          label="Certifications & Achievements"
          title="Verified Credentials"
          headingId="credentials-heading"
          aside="Extensible record · Zero filler"
        />

        <div className="grid grid-cols-1 gap-px border border-grid bg-grid md:grid-cols-2">
          {CREDENTIALS.map((cred) => (
            <div key={cred.index} className="reveal-up flex flex-col justify-between gap-8 bg-void p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 font-mono text-[10px] tracking-[0.12em] uppercase">
                <span className="text-sage">{cred.category}</span>
                <span className="text-ink-muted font-tabular">{cred.period}</span>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-ink-primary sm:text-2xl">
                  {cred.title}
                </h3>
                <p className="font-sans text-sm text-ink-secondary">{cred.issuer}</p>
              </div>

              <div className="flex items-center justify-between border-t border-grid pt-4 font-mono text-xs">
                <span className="text-ink-primary font-tabular">{cred.detail}</span>
                <span className="text-signal font-tabular">{cred.index}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
