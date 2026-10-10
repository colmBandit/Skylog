import { FaFacebookF, FaTwitter, FaInstagram } from 'react-icons/fa';
import Logo from './Logo';
import './Footer.css';

const SOCIAL_LINKS = [
  { href: 'https://facebook.com', label: 'Facebook', icon: FaFacebookF },
  { href: 'https://twitter.com', label: 'Twitter', icon: FaTwitter },
  { href: 'https://instagram.com', label: 'Instagram', icon: FaInstagram },
];

const Footer = () => (
  <footer className="footer">
    <div className="footer-inner">
      <div className="footer-brand">
        <Logo size={26} />
        <p>The digital logbook for pilots.</p>
      </div>
      <div className="footer-social">
        {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
            <Icon aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
    <p className="footer-copy">&copy; {new Date().getFullYear()} SkyLog. All rights reserved.</p>
  </footer>
);

export default Footer;
