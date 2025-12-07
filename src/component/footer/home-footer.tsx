import React from 'react';
import appStoreBadge from 'assets/iconAppStoreEN_noinline.svg';
import googlePlayBadge from 'assets/iconGooglePlayEN_noinline.svg';
import appGalleryBadge from 'assets/iconAppGallery_noinline.svg';
import facebookIcon from 'assets/iconFacebook_noinline.svg';
import youtubeIcon from 'assets/iconYoutube_noinline.svg';
import instagramIcon from 'assets/iconInstagram_noinline.svg';

const HomeFooter: React.FC = () => (
  <footer className="home-footer">
    <div className="footer-cta">
      <div className="footer-cta-text">
        <h3>Find amazing deals on the go.</h3>
        <p>Download OLX app now!</p>
      </div>
      <div className="footer-cta-image">
        <div className="phone-mockup" />
      </div>
      <div className="footer-cta-badges">
        <div className="store-badges">
          <a className="store-badge" href="#">
            <img src={appStoreBadge} alt="App Store" />
          </a>
          <a className="store-badge" href="#">
            <img src={googlePlayBadge} alt="Google Play" />
          </a>
          <a className="store-badge" href="#">
            <img src={appGalleryBadge} alt="AppGallery" />
          </a>
        </div>
      </div>
    </div>

    <div className="footer-links">
      <div className="footer-column">
        <div className="footer-title">Popular Categories</div>
        <ul>
          <li>Cars</li>
          <li>Flats for rent</li>
          <li>Mobile Phones</li>
          <li>Jobs</li>
        </ul>
      </div>
      <div className="footer-column">
        <div className="footer-title">Trending Searches</div>
        <ul>
          <li>Bikes</li>
          <li>Watches</li>
          <li>Books</li>
          <li>Dogs</li>
        </ul>
      </div>
      <div className="footer-column">
        <div className="footer-title">About Us</div>
        <ul>
          <li>Contact Us</li>
          <li>OLX for Businesses</li>
        </ul>
      </div>
      <div className="footer-column">
        <div className="footer-title">OLX</div>
        <ul>
          <li>Help</li>
          <li>Sitemap</li>
          <li>Terms of use</li>
          <li>Privacy Policy</li>
        </ul>
      </div>
      <div className="footer-column">
        <div className="footer-title">Follow Us</div>
        <div className="social-icons">
          <a href="#" aria-label="Facebook">
            <img src={facebookIcon} alt="Facebook" />
          </a>
          <a href="#" aria-label="YouTube">
            <img src={youtubeIcon} alt="YouTube" />
          </a>
          <a href="#" aria-label="Instagram">
            <img src={instagramIcon} alt="Instagram" />
          </a>
        </div>
        <div className="store-badges small">
          <a className="store-badge small" href="#">
            <img src={appStoreBadge} alt="App Store" />
          </a>
          <a className="store-badge small" href="#">
            <img src={googlePlayBadge} alt="Google Play" />
          </a>
          <a className="store-badge small" href="#">
            <img src={appGalleryBadge} alt="AppGallery" />
          </a>
        </div>
      </div>
    </div>

    <div className="footer-bottom">
      <div className="footer-bottom-text">Classifieds in Lebanon.</div>
      <div className="footer-bottom-copy">© 2006–2025 OLX</div>
    </div>
  </footer>
);

export default HomeFooter;

