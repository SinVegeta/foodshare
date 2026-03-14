import React from 'react';
import { Link } from 'react-router-dom';
import { FaGithub, FaTwitter, FaLinkedin, FaEnvelope } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">FoodShare</h3>
            <p className="text-sm">
              Connecting restaurants with surplus food to NGOs and people in need, 
              reducing food waste and fighting hunger.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-green-400 transition">Home</Link></li>
              <li><Link to="/map" className="hover:text-green-400 transition">Explore Map</Link></li>
              <li><Link to="/about" className="hover:text-green-400 transition">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-green-400 transition">Contact</Link></li>
            </ul>
          </div>

          {/* For Users */}
          <div>
            <h4 className="text-white font-semibold mb-4">For Users</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/register" className="hover:text-green-400 transition">Register</Link></li>
              <li><Link to="/login" className="hover:text-green-400 transition">Login</Link></li>
              <li><Link to="/faq" className="hover:text-green-400 transition">FAQ</Link></li>
              <li><Link to="/help" className="hover:text-green-400 transition">Help Center</Link></li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="text-white font-semibold mb-4">Connect With Us</h4>
            <div className="flex space-x-4 mb-4">
              <a href="#" className="text-2xl hover:text-green-400 transition">
                <FaGithub />
              </a>
              <a href="#" className="text-2xl hover:text-green-400 transition">
                <FaTwitter />
              </a>
              <a href="#" className="text-2xl hover:text-green-400 transition">
                <FaLinkedin />
              </a>
              <a href="#" className="text-2xl hover:text-green-400 transition">
                <FaEnvelope />
              </a>
            </div>
            <p className="text-sm">
              Email: support@foodshare.com<br />
              Phone: +91 1234567890
            </p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} FoodShare Platform. All rights reserved.</p>
          <div className="mt-2 space-x-4">
            <Link to="/privacy" className="hover:text-green-400 transition">Privacy Policy</Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-green-400 transition">Terms of Service</Link>
            <span>•</span>
            <Link to="/cookies" className="hover:text-green-400 transition">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
