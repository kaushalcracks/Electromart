import React, { useState } from "react";
import { FaPhoneAlt, FaEnvelope } from "react-icons/fa";

export const ServicePage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    serviceType: "",
    productIssue: "",
    description: "",
    productType: "",
    model: "",
    serialNumber: "",
    image: null,
    billImage: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({ ...formData, [name]: files ? files[0] : value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Service request submitted successfully!");
    // Additional logic to handle form submission can be added here
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-center py-20 rounded-b-3xl shadow-lg">
        <h1 className="text-5xl font-extrabold mb-2">
          Expert Repair & Return Services
        </h1>
        <p className="text-lg mb-8">
          Fast and reliable service for all your products!
        </p>
        <a
          href="#form"
          className="bg-white text-teal-600 font-semibold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition-transform transform hover:scale-105"
        >
          Request a Service
        </a>
      </section>

      <div className="flex items-center justify-center p-10 flex-1">
        <div className="bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-3xl shadow-lg transition-all hover:shadow-lg w-full max-w-3xl">
          <h2 className="text-4xl font-bold text-gray-800 mb-6" id="form">
            Repair and Return Request
          </h2>
          <p className="text-gray-600 leading-relaxed mb-8">
            Fill out the form below, and we will get back to you shortly!
          </p>

          {/* Contact Info Section */}
          <div className="flex flex-col space-y-4 mb-10">
            <div className="flex items-center space-x-4">
              <FaPhoneAlt className="text-teal-600 text-xl" />
              <span className="text-gray-700 font-medium text-lg">
                +1 234 567 890
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <FaEnvelope className="text-teal-600 text-xl" />
              <span className="text-gray-700 font-medium text-lg">
                support@ecommerce.com
              </span>
            </div>
          </div>

          {/* Service Request Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Your Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                placeholder="Enter your name"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                placeholder="Enter your email"
              />
            </div>

            {/* Product Type */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Product Type
              </label>
              <select
                name="productType"
                value={formData.productType}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
              >
                <option value="" disabled>
                  Select a product
                </option>
                <option value="Mobile">Mobile</option>
                <option value="TV">TV</option>
                <option value="AC">AC</option>
                <option value="Washing-machine">Washing Machine</option>
                <option value="Laptop">Laptop</option>
              </select>
            </div>

            {/* Model Input */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Model{" "}
                <span className="text-gray-500 text-sm">(e.g. iPhone 13)</span>
              </label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                placeholder="Enter the model of the product"
              />
            </div>

            {/* Serial Number Input */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Serial Number{" "}
                <span className="text-gray-500 text-sm">(e.g. SN123456)</span>
              </label>
              <input
                type="text"
                name="serialNumber"
                value={formData.serialNumber}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                placeholder="Enter the serial number of the product"
              />
            </div>

            {/* Service Type for Issue */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Select Issue Type
              </label>
              <select
                name="productIssue"
                value={formData.productIssue}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
              >
                <option value="" disabled>
                  Select an issue
                </option>
                <option value="Repair">Repair</option>
                <option value="Return">Return</option>
                <option value="Replace">Replace</option>
              </select>
            </div>

            {/* Product Image Upload */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Upload Image of the Issue
              </label>
              <input
                type="file"
                name="image"
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
              />
            </div>

            {/* Bill Image Upload */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Upload Bill Image
              </label>
              <input
                type="file"
                name="billImage"
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-teal-500 transition"
                rows="4"
                placeholder="Describe your issue or request"
              ></textarea>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-teal-600 to-cyan-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-teal-500/50 transition duration-300 transform hover:scale-105"
            >
              Submit Request
            </button>
          </form>

          {/* Additional Information Section */}
          <div className="mt-10 border-t border-gray-300 pt-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              Why Choose Our Repair Services?
            </h3>
            <ul className="list-disc pl-5 space-y-2 text-gray-600">
              <li>Experienced technicians ready to assist you</li>
              <li>Quick turnarounds for repairs and replacements</li>
              <li>Comprehensive service for all types of products</li>
              <li>Customer-centric approach ensuring satisfaction</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
