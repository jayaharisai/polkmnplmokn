import { sub } from "@/app/fonts";
import { SITE } from "@/content/site";
import SandWord from "@/components/sand-word";
import "./hero.css";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export default function Hero() {
  return (
    <section className="hero" id="top" data-theme="dark">
      <div className="hero-inner">
        <p className="hero-eyebrow rise" style={delay(250)}>
          {SITE.eyebrow}
        </p>
        <h1 className="hero-title">
          <span className="line">
            <span className="rise-up" style={delay(350)}>Designing</span>
          </span>
          <span className="line">
            <span className="rise-up" style={delay(470)}>products</span>
          </span>
          <span className="line">
            <span className="rise-up" style={delay(590)}>used by </span>
            <SandWord>millions.</SandWord>
          </span>
        </h1>
        <p className={`hero-sub rise ${sub.className}`} style={delay(900)}>
          {SITE.tagline}
        </p>
      </div>
      <span className="hero-scroll rise" style={delay(1100)}>
        <span className="hero-scroll-label">Scroll</span>
        <span className="hero-scroll-line" aria-hidden="true">
          <i />
        </span>
      </span>
    </section>
  );
}
