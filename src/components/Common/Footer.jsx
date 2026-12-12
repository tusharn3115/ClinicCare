import React from "react";
import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
} from "react-icons/fa";
import ClinicCareLogo from "./ClinicCareLogo";

const Footer = () => {
  return (
    <footer className="bg-white pt-16 pb-8 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-4 sm:grid-cols-1 gap-10 mb-12 text-left">
          {/* Column 1: Logo and Info */}
          <div className="space-y-4">
            <ClinicCareLogo showTagline={true} />
            <p className="text-gray-500 text-xs leading-relaxed pt-2">
              ClinicCare connects you with premier healthcare clinics and verified medical specialists across Chandigarh, Panchkula, and Greater Tricity.
            </p>
            <div className="flex gap-2.5 pt-1">
              <a
                href="#"
                className="w-8 h-8 rounded-xl bg-slate-50 border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-blue-600 hover:text-white transition-colors"
              >
                <FaFacebookF size={12} />
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-xl bg-slate-50 border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-blue-600 hover:text-white transition-colors"
              >
                <FaInstagram size={12} />
              </a>
              <a
                href="#"
                className="w-8 h-8 rounded-xl bg-slate-50 border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-blue-600 hover:text-white transition-colors"
              >
                <FaLinkedinIn size={12} />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-bold text-gray-900 text-sm mb-4">
              Quick Navigation
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link
                  to="/"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/our-doctors"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Our Specialists
                </Link>
              </li>
              <li>
                <Link
                  to="/book-appointment"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link
                  to="/near-by-clinic"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  Find Clinics on Map
                </Link>
              </li>
              <li>
                <Link
                  to="/about-us"
                  className="text-gray-600 hover:text-blue-600 transition-colors"
                >
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Medical Specialties */}
          <div>
            <h4 className="font-bold text-gray-900 text-sm mb-4">
              Specialized Care
            </h4>
            <ul className="space-y-2.5 text-xs text-gray-600">
              <li>Cardiology &amp; Heart Care</li>
              <li>Dermatology &amp; Cosmetology</li>
              <li>Orthopedics &amp; Joint Surgery</li>
              <li>Dental &amp; Maxillofacial</li>
              <li>Pediatrics &amp; Child Health</li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h4 className="font-bold text-gray-900 text-sm mb-4">
              Tricity Care Center
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-start gap-2.5">
                <FaPhoneAlt className="text-blue-600 mt-0.5 shrink-0" size={12} />
                <span className="text-gray-600">+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FaEnvelope className="text-blue-600 mt-0.5 shrink-0" size={12} />
                <span className="text-gray-600">support@cliniccare.in</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FaMapMarkerAlt className="text-blue-600 mt-0.5 shrink-0" size={12} />
                <span className="text-gray-600">
                  Sector 17 &amp; Sector 35-C, Chandigarh, India
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} ClinicCare. All rights reserved.</p>
          <p>Verified Healthcare Network for Tricity</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;