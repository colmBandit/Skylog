import { Link } from 'react-router-dom';
import {
  FaBook,
  FaCloudUploadAlt,
  FaChartLine,
  FaArrowRight,
  FaLongArrowAltRight,
  FaClock,
  FaPlane,
  FaQuoteLeft,
  FaGlobeAfrica,
} from 'react-icons/fa';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import './Home.css';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#about-us', label: 'About Us' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
];

const FEATURES = [
  {
    icon: FaBook,
    title: 'Automated Logbook',
    text: 'Keep your flight records up-to-date with our automated logbook that syncs across all your devices.',
  },
  {
    icon: FaCloudUploadAlt,
    title: 'Cloud Backup',
    text: 'Your logs are securely stored in the cloud, accessible anytime, anywhere.',
  },
  {
    icon: FaChartLine,
    title: 'Flight Analytics',
    text: 'Get insights and reports on your flight data to improve your flying experience.',
  },
];

const TESTIMONIALS = [
  {
    quote: 'SkyLog has revolutionized the way I log my hours. It’s simple and intuitive!',
    author: 'Captain Jane Doe',
  },
  {
    quote: 'The cloud backup feature gives me peace of mind knowing my data is secure.',
    author: 'First Officer John Smith',
  },
  {
    quote: 'Flight analytics have helped me improve my skills by analyzing my data.',
    author: 'Private Pilot Mary Johnson',
  },
];

const FAQS = [
  {
    q: 'What is SkyLog?',
    a: 'SkyLog is a digital platform for pilots to log their flight hours, replacing traditional paper logbooks.',
  },
  {
    q: 'How do I sign up for SkyLog?',
    a: 'Click on “Get Started for Free” and complete the registration form to sign up.',
  },
  {
    q: 'Is my data secure on SkyLog?',
    a: 'Yes, we use advanced encryption to ensure your data is safe and secure.',
  },
  {
    q: 'Can I access SkyLog on mobile?',
    a: 'Yes, SkyLog is fully responsive and can be used on any device.',
  },
  {
    q: 'Is SkyLog free?',
    a: 'Yes, SkyLog is completely free for aviation enthusiasts and pilots.',
  },
  {
    q: 'How do I contact SkyLog support?',
    a: 'You can reach us via our contact form or email us at support@skylog.com.',
  },
];

// Sample rows for the decorative dashboard preview in the hero.
const PREVIEW_FLIGHTS = [
  { from: 'WIL', to: 'NYK', aircraft: 'Cessna 172', time: '1h 25m' },
  { from: 'NBO', to: 'MBA', aircraft: 'Embraer 190', time: '0h 55m' },
  { from: 'KIS', to: 'NBO', aircraft: 'DHC-8', time: '0h 50m' },
];

const initials = (name) =>
  name
    .split(' ')
    .slice(-2)
    .map((part) => part[0])
    .join('');

const DashboardPreview = () => (
  <div className="preview" aria-hidden="true">
    <div className="preview-glow" />
    <div className="preview-card">
      <div className="preview-header">
        <span className="preview-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="preview-title">Flight log</span>
      </div>
      <div className="preview-stats">
        <div>
          <span>Flight hours</span>
          <strong>128.5</strong>
        </div>
        <div>
          <span>Flights</span>
          <strong>64</strong>
        </div>
        <div>
          <span>Top route</span>
          <strong className="mono">WIL→NYK</strong>
        </div>
      </div>
      <ul className="preview-rows">
        {PREVIEW_FLIGHTS.map((f) => (
          <li key={f.from + f.to}>
            <span className="preview-route mono">
              {f.from} <FaLongArrowAltRight /> {f.to}
            </span>
            <span className="preview-aircraft">{f.aircraft}</span>
            <span className="preview-time mono">{f.time}</span>
          </li>
        ))}
      </ul>
    </div>
    <div className="preview-chip preview-chip-top">
      <FaClock /> <span className="mono">+1h 25m</span> logged
    </div>
    <div className="preview-chip preview-chip-bottom">
      <FaPlane /> Next: <span className="mono">NBO → MYD</span>
    </div>
  </div>
);

const Home = () => (
  <div className="home">
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" aria-label="SkyLog home">
          <Logo size={30} />
        </Link>
        <nav className="site-nav" aria-label="Sections">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="site-auth">
          <Link to="/login" className="btn btn-ghost">
            Sign in
          </Link>
          <Link to="/register" className="btn btn-primary">
            Sign up
          </Link>
        </div>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-text">
          <span className="eyebrow">
            <FaGlobeAfrica aria-hidden="true" /> Everything You Need, All in One Place
          </span>
          <h1>
            Streamline Your <span className="text-gradient">Flight Logs</span> with SkyLog
          </h1>
          <p className="hero-description">
            Effortlessly log your flight hours and manage your aviation career with our all-in-one
            digital solution.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started for Free <FaArrowRight aria-hidden="true" />
            </Link>
            <a href="#features" className="btn btn-secondary btn-lg">
              Explore Features
            </a>
          </div>
          <ul className="hero-points">
            <li>Free forever</li>
            <li>PDF export</li>
            <li>Works on any device</li>
          </ul>
        </div>
        <DashboardPreview />
      </section>

      <section id="features" className="section">
        <div className="section-head">
          <span className="section-kicker">Features</span>
          <h2>Built for the way pilots fly</h2>
        </div>
        <div className="feature-grid">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="feature-card">
              <span className="feature-icon">
                <Icon aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="about-us" className="section">
        <div className="about">
          <div className="about-text">
            <span className="section-kicker">About Us</span>
            <h2>What Makes Our Service Special?</h2>
            <p>
              SkyLog provides a seamless digital solution for pilots to log and manage their flight
              hours. Our platform brings the latest technology into the cockpit, ensuring your logs
              are accurate and easily accessible.
            </p>
            <Link to="/register" className="btn btn-primary">
              Get Started for Free <FaArrowRight aria-hidden="true" />
            </Link>
          </div>
          <div className="about-visual">
            <div className="about-orbit">
              <img src="/images/pilot.png" alt="Pilot with a digital logbook" />
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="section-kicker">Testimonials</span>
          <h2>What Pilots Say</h2>
        </div>
        <div className="testimonial-grid">
          {TESTIMONIALS.map(({ quote, author }) => (
            <figure key={author} className="testimonial-card">
              <FaQuoteLeft className="testimonial-mark" aria-hidden="true" />
              <blockquote>{quote}</blockquote>
              <figcaption>
                <span className="testimonial-avatar">{initials(author)}</span>
                {author}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="faq" className="section">
        <div className="section-head">
          <span className="section-kicker">FAQ</span>
          <h2>Frequently Asked Questions</h2>
        </div>
        <div className="faq-list">
          {FAQS.map(({ q, a }) => (
            <details key={q} className="faq-item">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="contact" className="section">
        <div className="contact card">
          <div className="contact-text">
            <span className="section-kicker">Contact</span>
            <h2>Contact Us</h2>
            <p>
              If you have any questions or need support, feel free to reach out to us using the
              form.
            </p>
          </div>
          <form className="contact-form">
            <div className="form-grid">
              <label className="field">
                <span className="field-label">Your name</span>
                <input className="input" type="text" required />
              </label>
              <label className="field">
                <span className="field-label">Your email</span>
                <input className="input" type="email" required />
              </label>
              <label className="field span-2">
                <span className="field-label">Your message</span>
                <textarea className="input" required></textarea>
              </label>
            </div>
            <button type="submit" className="btn btn-primary">
              Send Message
            </button>
          </form>
        </div>
      </section>
    </main>

    <Footer />
  </div>
);

export default Home;
