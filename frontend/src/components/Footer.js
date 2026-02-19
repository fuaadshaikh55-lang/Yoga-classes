import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-secondary border-t border-border" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white font-heading text-xl">Y</span>
              </div>
              <span className="text-2xl font-heading text-primary">ZenFlow</span>
            </div>
            <p className="text-foreground-muted text-sm leading-relaxed">
              Transform your body and mind through the ancient practice of yoga. Join our community today.
            </p>
          </div>

          <div>
            <h4 className="font-heading text-lg mb-4 text-foreground">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/classes" className="text-foreground-muted hover:text-primary transition-colors text-sm">Classes</Link></li>
              <li><Link to="/instructors" className="text-foreground-muted hover:text-primary transition-colors text-sm">Instructors</Link></li>
              <li><Link to="/pricing" className="text-foreground-muted hover:text-primary transition-colors text-sm">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-lg mb-4 text-foreground">Contact</h4>
            <ul className="space-y-2 text-sm text-foreground-muted">
              <li>Email: info@zenflow.yoga</li>
              <li>Phone: (555) 123-4567</li>
              <li>Address: 123 Wellness St, City</li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-lg mb-4 text-foreground">Follow Us</h4>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-white transition-all">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-white transition-all">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-white transition-all">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-white transition-all">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-sm text-foreground-muted">
            © 2024 ZenFlow Yoga Studio. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;