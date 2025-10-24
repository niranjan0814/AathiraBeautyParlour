import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Instagram, Youtube } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-white text-xl font-bold mb-4">Aathira Beauty</h3>
            <p className="text-sm mb-4">
              Your trusted beauty partner in Negombo. Professional beauty services 
              with a personal touch.
            </p>
            <div className="flex space-x-4">
              <a href="https://facebook.com" className="hover:text-primary-400 transition">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://instagram.com" className="hover:text-primary-400 transition">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://youtube.com" className="hover:text-primary-400 transition">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/services" className="hover:text-primary-400 transition">Services</Link></li>
              <li><Link to="/packages" className="hover:text-primary-400 transition">Packages</Link></li>
              <li><Link to="/gallery" className="hover:text-primary-400 transition">Gallery</Link></li>
              <li><Link to="/blog" className="hover:text-primary-400 transition">Blog</Link></li>
              <li><Link to="/about" className="hover:text-primary-400 transition">About Us</Link></li>
            </ul>
          </div>
          
          {/* Services */}
          <div>
            <h3 className="text-white font-semibold mb-4">Services</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/services/bridal" className="hover:text-primary-400 transition">Bridal Makeup</Link></li>
              <li><Link to="/services/hair" className="hover:text-primary-400 transition">Hair Styling</Link></li>
              <li><Link to="/services/facial" className="hover:text-primary-400 transition">Facials</Link></li>
              <li><Link to="/services/nails" className="hover:text-primary-400 transition">Nail Care</Link></li>
              <li><Link to="/services/spa" className="hover:text-primary-400 transition">Spa Treatments</Link></li>
            </ul>
          </div>
          
          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                <span>123 Main Street<br />Negombo, Sri Lanka</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <a href="tel:+94777123456" className="hover:text-primary-400 transition">
                  +94 777 123 456
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <a href="mailto:info@aathirabeauty.lk" className="hover:text-primary-400 transition">
                  info@aathirabeauty.lk
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
          <p>&copy; {new Date().getFullYear()} Aathira Beauty Parlour. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <Link to="/privacy" className="hover:text-primary-400 transition">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-primary-400 transition">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;