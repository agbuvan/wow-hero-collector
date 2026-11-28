import Image from "next/image";
import Link from "next/link";
import { GAME_TITLE } from "@/content/constants";

export default function LandingPage() {
  return (
    <div className="landing">
      <section className="landing-hero" aria-label={`${GAME_TITLE} hero`}>
        <div className="landing-hero-media">
          <Image
            src="/brand/heroes-of-honor-hero-banner.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
          />
        </div>
        <div className="landing-hero-scrim" aria-hidden />
        <div className="landing-hero-content">
          <Image
            src="/brand/heroes-of-honor-logo.jpg"
            alt={GAME_TITLE}
            width={900}
            height={360}
            className="landing-logo"
            priority
          />
          <p className="landing-tagline">
            Summon original champions, form a party of five, and claim victory
            with full auto battle and tap-to-skill combat — free to play.
          </p>
          <div className="landing-ctas">
            <Link href="/play" className="lof-btn primary">
              Play
            </Link>
            <Link href="/play/campaign" className="lof-btn ghost">
              Campaign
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
