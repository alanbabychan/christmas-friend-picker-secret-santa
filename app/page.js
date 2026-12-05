import Image from 'next/image';
import Link from 'next/link';
import SiteHeader from '@/app/components/SiteHeader';

export default function HomePage() {
  return (
    <main className="home-page">
      <SiteHeader checkAuth />
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">THE HOLIDAY DRAW, MADE EASY</p>
          <h1>A little magic for your holiday exchange.</h1>
          <p className="hero-tagline">One box. One friend. A little Christmas magic.</p>
          <p className="hero-description">
            Bring everyone together for a Secret Santa draw. Share private links and let each
            person discover their Christmas friend.
          </p>
          <div className="hero-actions">
            <Link className="hero-primary-action" href="/register" data-analytics-label="create_gift_box">
              Create and Share Gift Boxes<span aria-hidden="true"></span>
            </Link>
          </div>
          <p className="hero-note">Save your draws and return anytime to retrieve participant links.</p>
          <p className="hero-tagline">Spread joy. Share surprises. 🎁</p>
                    <p className="hero-description">
           The most wonderful time of the year is here! Bring your friends together.
One name, one surprise, and one little secret waiting to make someone's holiday magical. ✨
          </p>

        </div>
        <div className="hero-visual">
          <Image
            className="hero-illustration"
            src="/cozy-winter-village.png"
            alt="Santa holding a glowing gift beside Secret Santa Christmas Friend Picker branding"
            fill
            sizes="(max-width: 900px) 100vw, 48vw"
            unoptimized
            priority
          />
        </div>
      </section>

      <section className="home-details">
        <div className="home-section-heading">
          <p className="eyebrow">HOW IT WORKS</p>
          <h2>All the fun, none of the guesswork.</h2>
          <p className="home-section-description">
            Set up your draw, choose a gift box, and let the Christmas surprise unfold.
          </p>
        </div>
        <div className="feature-grid">
          <article className="feature-card">
            <span className="feature-number">01</span>
            <h3>Create your draw</h3>
            <p>Add participant names and get a private link for everyone.</p>
          </article>
          <article className="feature-card">
            <span className="feature-number">02</span>
            <h3>Choose a gift box</h3>
            <p>Each person opens one available box to discover their Christmas friend.</p>
          </article>
          <article className="feature-card">
            <span className="feature-number">03</span>
            <h3>Keep the surprise</h3>
            <p>Used boxes stay closed to others, and each private link can pick only once.</p>
          </article>
        </div>
        <div className="steps-cta">
          <div>
            <p className="eyebrow">READY WHEN YOU ARE</p>
            <h3>Bring a little more magic to your gift exchange.</h3>
          </div>
          <Link className="hero-primary-action" href="/register" data-analytics-label="start_draw">
            Start your draw <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className="home-faq" aria-labelledby="faq-heading">
        <div className="faq-intro">
          <p className="eyebrow">QUICK ANSWERS</p>
          <h2 id="faq-heading">Frequently asked questions</h2>
          <p>Good to know before your gift exchange begins.</p>
        </div>
        <div className="faq-list">
          <details className="faq-item" name="homepage-faq">
            <summary data-analytics-label="faq_question">
              How do I create a draw?
              <span aria-hidden="true">+</span>
            </summary>
            <p>
              Create an account, add participant names, then share each person&apos;s private link.
            </p>
          </details>
          <details className="faq-item" name="homepage-faq">
            <summary data-analytics-label="faq_question">
              How many people can join a draw?
              <span aria-hidden="true">+</span>
            </summary>
            <p>You can add 2–100 unique participants to a draw.</p>
          </details>
          <details className="faq-item" name="homepage-faq">
            <summary data-analytics-label="faq_question">
              Do participants need an account?
              <span aria-hidden="true">+</span>
            </summary>
            <p>
              No. Participants can open their private link and choose a gift box without signing in.
            </p>
          </details>
          <details className="faq-item" name="homepage-faq">
            <summary data-analytics-label="faq_question">
              Can someone pick more than once or choose themselves?
              <span aria-hidden="true">+</span>
            </summary>
            <p>
              Each participant link can make one pick, and the draw prevents participants from
              picking their own name.
            </p>
          </details>
          <details className="faq-item" name="homepage-faq">
            <summary data-analytics-label="faq_question">
              Where can I find participant links later?
              <span aria-hidden="true">+</span>
            </summary>
            <p>You can find your saved draws and participant links in your account dashboard.</p>
          </details>
          <details className="faq-item" name="homepage-faq">
            <summary data-analytics-label="faq_question">
              What happens after a gift box is opened?
              <span aria-hidden="true">+</span>
            </summary>
            <p>
              The participant discovers their Christmas friend, and that box stays unavailable to
              everyone else.
            </p>
          </details>
        </div>
      </section>

      <section className="community-section">
        <div className="community-main">
          <div className="community-intro">
            <p className="eyebrow">CONTRIBUTIONS &amp; COMMUNITY</p>
            <h2>Built for holiday joy. Better together.</h2>
            <p>
              The Christmas Friend Picker makes celebrations more fun, exciting, and memorable.
              Fork the repository, explore the source, and make it your own.
            </p>
            <p>Contributions are always welcome!</p>
            <a
              className="hero-primary-action community-link"
              href="https://github.com/alanbabychan/christmas-friend-picker-secret-santa"
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-label="explore_project"
            >
              Explore the project <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="community-actions" aria-label="Ways to contribute">
            <article className="community-action-card">
              <span className="community-action-icon" aria-hidden="true">💡</span>
              <div>
                <h3>Share an idea</h3>
                <p>Have a new idea? Open an issue.</p>
              </div>
            </article>
            <article className="community-action-card">
              <span className="community-action-icon" aria-hidden="true">🐛</span>
              <div>
                <h3>Report a bug</h3>
                <p>Found a bug? Submit a bug report.</p>
              </div>
            </article>
            <article className="community-action-card">
              <span className="community-action-icon" aria-hidden="true">🚀</span>
              <div>
                <h3>Build a feature</h3>
                <p>Submit a pull request with an enhancement.</p>
              </div>
            </article>
            <article className="community-action-card">
              <span className="community-action-icon" aria-hidden="true">⭐</span>
              <div>
                <h3>Show your support</h3>
                <p>Like the project? Give the repository a star.</p>
              </div>
            </article>
          </div>
        </div>

        <div className="community-footer">
          <div className="community-credits">
            <p className="eyebrow">WITH THANKS</p>
            <h3>Credits &amp; Acknowledgements</h3>
            <p>Special thanks to everyone who contributed ideas to bringing this project to life.</p>
            <p className="community-credit-names">
              <span>Hashim Mohamedkutty</span>
              <span aria-hidden="true">|</span>
              <span>Manu R R</span>
              <span aria-hidden="true">|</span>
              <span>Ashwathy Mangalassery</span>
              <span aria-hidden="true">|</span>
              <span>Jerin Johnson</span>
            </p>
            <p className="community-credit-team">And to all Team Members. </p>
          </div>
          <div className="community-signoff">
            <p>Let&apos;s build, collaborate, and spread the Christmas spirit together!</p>
            <p>Happy Coding &amp; Merry Christmas! 🎅🎁</p>
          </div>
        </div>
      </section>
    </main>
  );
}
