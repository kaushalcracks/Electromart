import React, { useState } from "react";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFacebookF,
  FaTwitter,
  FaInstagram,
} from "react-icons/fa";

export const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Message sent successfully!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-gray-50 to-gray-200 flex items-center justify-center p-10">
      <div className="bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-3xl shadow-xl transition-all hover:shadow-2xl w-full max-w-4xl">
        <div className="flex flex-col md:flex-row space-y-10 md:space-y-0 md:space-x-10">
          {/* Contact Info Section */}
          <div className="flex flex-col space-y-6 md:w-1/2">
            <h2 className="text-4xl font-extrabold text-gray-800">
              Contact Us
            </h2>
            <p className="text-gray-700 leading-relaxed">
              We are always here to help. Reach out to us through any of the
              following methods or use the contact form to send us a message.
            </p>
            <div className="flex flex-col space-y-4">
              <div className="flex items-center space-x-4">
                <FaPhoneAlt className="text-teal-600 text-xl" />
                <span className="text-gray-800 font-medium text-lg">
                  +1 234 567 890
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <FaEnvelope className="text-teal-600 text-xl" />
                <span className="text-gray-800 font-medium text-lg">
                  contact@ecommerce.com
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <FaMapMarkerAlt className="text-teal-600 text-xl" />
                <span className="text-gray-800 font-medium text-lg">
                  1234 Street Name, City, Country
                </span>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="flex space-x-4 pt-6">
              <a
                href="#"
                className="text-teal-600 hover:text-teal-700 transition duration-300 transform hover:scale-110"
              >
                <FaFacebookF size={28} />
              </a>
              <a
                href="#"
                className="text-teal-600 hover:text-teal-700 transition duration-300 transform hover:scale-110"
              >
                <FaTwitter size={28} />
              </a>
              <a
                href="#"
                className="text-teal-600 hover:text-teal-700 transition duration-300 transform hover:scale-110"
              >
                <FaInstagram size={28} />
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="md:w-1/2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-gray-800 font-semibold mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-teal-500 transition transform hover:scale-105"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label className="block text-gray-800 font-semibold mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-teal-500 transition transform hover:scale-105"
                  placeholder="Enter your email"
                />
              </div>
              <div>
                <label className="block text-gray-800 font-semibold mb-2">
                  Message
                </label>

                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-teal-500 transition transform hover:scale-105"
                  rows="6"
                  placeholder="Enter your message"
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-teal-500 to-teal-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-teal-500/50 transform hover:scale-105 transition duration-300"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
