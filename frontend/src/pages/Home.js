import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="home-container">
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <img src='/images/skylogo.png' alt='SkyLog logo' />
          </div>
          <nav className="nav-links">
            <Link to="/" className="nav-item">Home</Link>
            <Link to="/about" className="nav-item">About Us</Link>
            <Link to="/contact" className="nav-item">Contact</Link>
          </nav>
          <div className="nav-auth">
            <Link to="/login" className="nav-button">Sign In</Link>
            <Link to="/register" className="nav-button primary">Sign Up</Link>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="hero-section">
          <div className="text-content">
            <p className="tagline">Everything You Need, All in One Place <span role="img" aria-label="globe">🌍</span></p>
            <h1>Streamline Your Flight Logs with SkyLog</h1>
            <p className="description">Effortlessly log your flight hours and manage your aviation career with our all-in-one digital solution.</p>
            <button onClick={() => scrollToSection('features')} className="cta-button">Explore Features</button>
          </div>
          <div className="image-container">
            <img src="/images/pilot.png" alt="Dashboard illustration" className="hero-image" />
          </div>
        </section>

        <section id="features" className="features">
          <h2>Features</h2>
          <div className="features-content">
            <div className="feature-item">
              <img src="/images/icon1.png" alt="Icon" className="feature-icon" />
              <h4>Automated Logbook</h4>
              <p>Keep your flight records up-to-date with our automated logbook that syncs across all your devices.</p>
            </div>
            <div className="feature-item">
              <img src="/images/icon2.png" alt="Icon" className="feature-icon" />
              <h4>Cloud Backup</h4>
              <p>Your logs are securely stored in the cloud, accessible anytime, anywhere.</p>
            </div>
            <div className="feature-item">
              <img src="/images/icon3.png" alt="Icon" className="feature-icon" />
              <h4>Flight Analytics</h4>
              <p>Get insights and reports on your flight data to improve your flying experience.</p>
            </div>
          </div>
        </section>

        <section id="about-us" className="about-us">
          <h2>About Us</h2>
          <div className="about-content">
            <div className="about-text">
              <h3>What Makes Our Service Special?</h3>
              <p>SkyLog provides a seamless digital solution for pilots to log and manage their flight hours. Our platform brings the latest technology into the cockpit, ensuring your logs are accurate and easily accessible.</p>
              <Link to="/register" className="learn-more-button">Get Started for Free</Link>
            </div>
            <img src="/images/plane.png" alt="About Us" className="about-image" />
          </div>
        </section>

        <section className="testimonials">
          <h2>What Pilots Say</h2>
          <div className="testimonials-content">
            <div className="testimonial-item">
              <p>"SkyLog has revolutionized the way I log my hours. It’s simple and intuitive!"</p>
              <p className="author">- Captain Jane Doe</p>
            </div>
            <div className="testimonial-item">
              <p>"The cloud backup feature gives me peace of mind knowing my data is secure."</p>
              <p className="author">- First Officer John Smith</p>
            </div>
            <div className="testimonial-item">
              <p>"Flight analytics have helped me improve my skills by analyzing my data."</p>
              <p className="author">- Private Pilot Mary Johnson</p>
            </div>
          </div>
        </section>

        <section className="partners">
          <h2>Our Partners</h2>
          <div className="partners-content">
            <img src="/images/partner1.png" alt="Partner 1" className="partner-logo" />
            <img src="/images/partner2.png" alt="Partner 2" className="partner-logo" />
            <img src="/images/partner3.png" alt="Partner 3" className="partner-logo" />
            <img src="/images/partner4.png" alt="Partner 4" className="partner-logo" />
          </div>
        </section>

        <section id="contact" className="contact">
          <h2>Contact Us</h2>
          <div className="contact-content">
            <p>If you have any questions or need support, feel free to reach out to us using the form below.</p>
            <form className="contact-form">
              <input type="text" placeholder="Your Name" required />
              <input type="email" placeholder="Your Email" required />
              <textarea placeholder="Your Message" required></textarea>
              <button type="submit" className="cta-button">Send Message</button>
            </form>
          </div>
        </section>

        <section className="faq">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-content">
            <div className="faq-item">
              <h4>What is SkyLog?</h4>
              <p>SkyLog is a digital platform for pilots to log their flight hours, replacing traditional paper logbooks.</p>
            </div>
            <div className="faq-item">
              <h4>How do I sign up for SkyLog?</h4>
              <p>Click on "Get Started for Free" and complete the registration form to sign up.</p>
            </div>
            <div className="faq-item">
              <h4>Is my data secure on SkyLog?</h4>
              <p>Yes, we use advanced encryption to ensure your data is safe and secure.</p>
            </div>
            <div className="faq-item">
              <h4>Can I access SkyLog on mobile?</h4>
              <p>Yes, SkyLog is fully responsive and can be used on any device.</p>
            </div>
            <div className="faq-item">
              <h4>Is SkyLog free?</h4>
              <p>Yes, SkyLog is completely free for aviation enthusiasts and pilots.</p>
            </div>
            <div className="faq-item">
              <h4>How do I contact SkyLog support?</h4>
              <p>You can reach us via our contact form or email us at support@skylog.com.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;
