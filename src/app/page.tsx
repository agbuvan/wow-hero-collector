import Image from "next/image";
import Link from "next/link";
import { GAME_TAGLINE, GAME_TITLE } from "@/content/constants";

export default function LandingPage() {
  return (
    <div className="landing">
      <section className="landing-hero" aria-label={`${GAME_TITLE} hero`}>
        <div className="landing-hero-media">
          <Image
            src="/brand/heroes-of-honor-glamour-banner.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="landing-hero-scrim" aria-hidden />
        <div className="landing-hero-content">
          <h1 className="landing-brand-mark">
            Heroes of Honor
            <span>{GAME_TAGLINE}</span>
          </h1>
          <p className="landing-tagline">
            Summon glamorous champions, form a party of five, and level forever
            across classic-style zones for gold, mats, and XP — free to play.
          </p>
          <div className="landing-ctas">
            <Link href="/play" className="lof-btn primary">
              Play
            </Link>
            <Link href="/play/summon" className="lof-btn ghost">
              Summon Gate
            </Link>
          </div>
        </div>
      </section>
      <footer className="landing-foot">
        Original fantasy IP · No account required · Progress saves in this
        browser
      </footer>
    </div>
  );
}
