import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import PartnerForm from "@/components/PartnerForm";
import Icon, { type IconName } from "@/components/Icon";

export const metadata: Metadata = {
  alternates: { canonical: "/partners" },
  title: "Partner with Procela — Partner Program",
  description:
    "Join the Procela Partner Program. Solution, technology, reseller, and referral partners bring process-first data governance to regulated enterprises — deployed in the customer's own environment.",
};

const TRACKS: { icon: IconName; kicker: string; title: string; body: string }[] = [
  {
    icon: "stewardship",
    kicker: "Solution & implementation",
    title: "Deliver governance programs",
    body: "Consultancies and system integrators who stand up Procela for clients — scoping domains, mapping owners, and running the DG Foundation program to an audit-ready baseline. We train and enable your delivery team.",
  },
  {
    icon: "integration",
    kicker: "Technology & integration",
    title: "Build on the platform",
    body: "ISVs and data-platform vendors who integrate with Procela or run it alongside their product. Connect your catalog, lineage, or pipeline over metadata-only connections and the Model Context Protocol.",
  },
  {
    icon: "layers",
    kicker: "Reseller & channel",
    title: "Resell Procela",
    body: "Partners who sell Procela licenses into their own customer base — including on-premise and air-gapped deployments for regulated and public-sector accounts. Margin, deal registration, and co-selling support.",
  },
  {
    icon: "orchestration",
    kicker: "Referral",
    title: "Refer opportunities",
    body: "Firms who introduce Procela to the right teams without delivering themselves. Register an opportunity, make the introduction, and earn a referral fee when it closes.",
  },
];

const BENEFITS: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "shield",
    title: "A differentiated offering",
    body: "Lead with process-first governance that deploys in the customer's own environment — cloud, on-premise, or fully air-gapped. A fit for accounts most tools can't reach.",
  },
  {
    icon: "stewardship",
    title: "Enablement & training",
    body: "Hands-on onboarding, the training series, and direct access to our team so your people can scope, deploy, and run Procela with confidence.",
  },
  {
    icon: "orchestration",
    title: "Co-selling & deal support",
    body: "Deal registration, joint pursuits, and solution guidance on live opportunities — we work the deal with you, not around you.",
  },
  {
    icon: "audit",
    title: "Built for regulated buyers",
    body: "A tamper-evident audit trail, metadata-only connections, and no data egress — the evidence story regulated and public-sector customers need to say yes.",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Apply",
    body: "Tell us about your firm, the customers and industries you serve, and the kind of partnership you have in mind. A short form, not a procurement marathon.",
  },
  {
    n: "02",
    title: "Explore the fit",
    body: "We'll talk through where Procela fits your practice and your accounts, and agree what a first win looks like — a joint pursuit, an integration, or a referral.",
  },
  {
    n: "03",
    title: "Get enabled",
    body: "Your team gets onboarding, training, and the materials to position and demo Procela — plus deal registration and co-selling support when you're ready to go to market.",
  },
  {
    n: "04",
    title: "Grow together",
    body: "Land the first engagement, then expand — more domains, more accounts, deeper integration — with our team alongside you.",
  },
];

export default function PartnersPage() {
  return (
    <>
      <SiteHeader />

      <div className="page-hero">
        <div className="page-hero-inner">
          <span className="hero-eyebrow">Partner program</span>
          <h1>Bring process-first governance to your customers</h1>
          <p>
            Partner with Procela to deliver data governance that runs in the
            customer&apos;s own environment — cloud, on-premise, or air-gapped.
            Whether you implement, integrate, resell, or refer, there&apos;s a
            track for how you work.
          </p>
          <div className="hero-actions">
            <a className="btn-green" href="#apply">
              Become a partner
            </a>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-inner">
          <span className="eyebrow">Ways to partner</span>
          <h2 className="section-title">Four tracks, one program</h2>
          <p className="section-body">
            Pick the track that fits how you work — or tell us you&apos;re not sure
            and we&apos;ll help you find it.
          </p>
          <div className="card-grid">
            {TRACKS.map((t) => (
              <div className="card" key={t.kicker}>
                <div className="feature-icon">
                  <Icon name={t.icon} size={22} />
                </div>
                <span className="card-kicker">{t.kicker}</span>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <hr className="divider" />

      <section className="section">
        <div className="section-inner">
          <span className="eyebrow">Why partner with Procela</span>
          <h2 className="section-title">A program built to help you win</h2>
          <div className="card-grid">
            {BENEFITS.map((b) => (
              <div className="card" key={b.title}>
                <div className="feature-icon">
                  <Icon name={b.icon} size={22} />
                </div>
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <hr className="divider" />

      <section className="section">
        <div className="section-inner">
          <span className="eyebrow">How it works</span>
          <h2 className="section-title">From application to first win</h2>
          <div className="steps">
            {STEPS.map((s) => (
              <div className="step" key={s.n}>
                <div className="step-num">{s.n}</div>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <hr className="divider" />

      <section className="section" id="apply">
        <div className="section-inner">
          <span className="eyebrow">Become a partner</span>
          <h2 className="section-title">Tell us how you&apos;d like to work together</h2>
          <p className="section-body">
            Share a little about your firm and the partnership you have in mind.
            Our partnerships team will follow up to explore the fit.
          </p>
          <PartnerForm />
        </div>
      </section>

      <SiteFooter />
    </>
  );
}
