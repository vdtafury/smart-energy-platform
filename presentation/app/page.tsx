import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PipelineField } from "@/components/motion/pipeline-field";
import { SignalField } from "@/components/motion/signal-field";
import { PresentationButton } from "@/components/presentation/presentation-controls";
import { HeroInstrument } from "@/components/hero-instrument";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { homeFlowStory } from "@/content/flow-stories";

const heroFacts = [
  { value: "06", label: "Operational sites" },
  { value: "36", label: "Canonical smart meters" },
  { value: "07", label: "Source adapters" },
  { value: "03", label: "Independent experiences" },
];

const experiences = [
  {
    number: "01",
    eyebrow: "CORE APPLICATION",
    title: "The working platform.",
    description: "The complete product workspace: multi-source streaming, operational sites, normalized readings, alert lifecycle, and energy analytics.",
    tags: ["Real archive replay + simulator", "6 sites · 36 meters", "Operational analytics"],
    href: "/platform",
    action: "Enter core platform",
    status: "AVAILABLE",
  },
  {
    number: "02",
    eyebrow: "INDEPENDENT PRESENTATION",
    title: "Data Warehouse.",
    description: "A separate guided presentation for source integration, staging, data quality, dimensional modeling, ETL governance, OLAP, and BI.",
    tags: ["Dedicated pages", "Lecture mapping", "DW evidence"],
    href: "/data-warehouse",
    action: "Open DW track",
    status: "SEPARATE TRACK",
  },
  {
    number: "03",
    eyebrow: "INDEPENDENT PRESENTATION",
    title: "Advanced Software Engineering.",
    description: "A separate guided presentation for requirements, DFD/UML, architecture, design patterns, security, testing, and engineering quality.",
    tags: ["Dedicated pages", "Lecture mapping", "ASE evidence"],
    href: "/software-engineering",
    action: "Open ASE track",
    status: "SEPARATE TRACK",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content">
        <section className="hero" aria-labelledby="hero-title">
          <SignalField />
          <div className="shell hero__inner">
            <div className="hero__grid-layout">
              <div className="hero__copy">
                <p className="hero__eyebrow hero-enter hero-enter--one"><span />WATTLINE · ENERGY OPERATIONS &amp; ANALYTICS</p>
                <h1 id="hero-title" className="hero-enter hero-enter--two">From signal<span>to decision.</span></h1>
                <p className="hero__lead hero-enter hero-enter--three">
                  A working Smart Energy platform for multi-source readings, durable operations, and verifiable data-warehouse analysis.
                </p>
                <div className="hero__actions hero-enter hero-enter--four">
                  <PresentationButton />
                  <Link className="button button--text" href="/platform"><span>Enter core platform</span><ArrowRight size={16} aria-hidden="true" /></Link>
                  <a className="hero__contents-link" href="#experiences">Contents <ArrowDown size={13} aria-hidden="true" /></a>
                </div>
                <div className="hero__assurances hero-enter hero-enter--five">
                  <span>Functional product demo</span>
                  <span>Measured archive replay</span>
                  <span>Separate course tracks</span>
                </div>
              </div>
              <div className="hero__visual hero-enter hero-enter--three"><HeroInstrument /></div>
            </div>
            <div className="hero-facts hero-enter hero-enter--five">
              <div className="hero-facts__intro"><span>One system.<br />Operational and analytical.</span></div>
              {heroFacts.map((fact) => <div className="hero-fact" key={fact.label}><strong>{fact.value}</strong><span>{fact.label}</span></div>)}
            </div>
          </div>
        </section>

        <div className="shell"><PipelineField story={homeFlowStory} /></div>

        <section className="experience-section section shell" id="experiences" aria-labelledby="experiences-title">
          <Reveal className="section-heading section-heading--split">
            <div><p className="eyebrow">CHOOSE YOUR DESTINATION</p><h2 id="experiences-title">Three experiences.<br />Each with its own purpose.</h2></div>
            <p>The core application and the two presentations have separate pages, navigation, content, and presentation flows.</p>
          </Reveal>
          <div className="perspective-grid">
            {experiences.map((experience, index) => (
              <Reveal className="perspective-card" delay={index * 0.07} key={experience.href}>
                <article>
                  <div className="perspective-card__topline"><span>{experience.number}</span></div>
                  <p className="eyebrow">{experience.eyebrow}</p>
                  <h3>{experience.title}</h3>
                  <p className="perspective-card__description">{experience.description}</p>
                  <ul className="perspective-card__tags" aria-label="Experience characteristics">{experience.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                  <div className="experience-card__footer">
                    <span>{experience.status}</span>
                    <Link href={experience.href}>{experience.action}<ArrowUpRight size={15} aria-hidden="true" /></Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
