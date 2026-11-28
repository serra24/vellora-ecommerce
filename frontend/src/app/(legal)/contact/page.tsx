"use client";

import React, { useState } from "react";
import { Mail, Phone, MapPin, CheckCircle2 } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";

export default function ContactPage() {
  const { addToast } = useUIStore();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", inquiryType: "Styling", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    addToast("Inquiry received. Our concierge will contact you shortly.");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-luxury text-vellora-400 font-semibold">Client Concierge</span>
        <h1 className="font-serif text-3xl sm:text-4xl text-vellora-900 font-medium">How May We Assist You?</h1>
        <p className="text-xs text-vellora-500">Our concierge team in Paris & New York is at your service 7 days a week.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-6 text-xs text-vellora-600">
          <div className="space-y-1">
            <span className="font-semibold uppercase tracking-wider text-vellora-900 block">General Inquiries</span>
            <p className="flex items-center space-x-2 text-vellora-800">
              <Mail className="w-4 h-4 text-vellora-500" />
              <span>concierge@vellora-fashion.com</span>
            </p>
          </div>

          <div className="space-y-1">
            <span className="font-semibold uppercase tracking-wider text-vellora-900 block">Private Appointments</span>
            <p className="flex items-center space-x-2 text-vellora-800">
              <Phone className="w-4 h-4 text-vellora-500" />
              <span>+1 (800) 835-5672</span>
            </p>
          </div>

          <div className="space-y-1">
            <span className="font-semibold uppercase tracking-wider text-vellora-900 block">Atelier Flagship</span>
            <p className="flex items-start space-x-2 text-vellora-800">
              <MapPin className="w-4 h-4 text-vellora-500 mt-0.5" />
              <span>28 Rue du Faubourg Saint-Honoré, 75008 Paris, France</span>
            </p>
          </div>
        </div>

        <div className="md:col-span-7 bg-vellora-50 p-8 border border-vellora-200">
          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-700 mx-auto" />
              <h3 className="font-serif text-lg text-vellora-900">Message Received</h3>
              <p className="text-xs text-vellora-500">A dedicated advisor will respond to your inquiry within 24 hours.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-vellora-700 font-medium mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white border border-vellora-200 px-3 py-2 text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
                />
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-white border border-vellora-200 px-3 py-2 text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
                />
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">Topic</label>
                <select
                  value={formData.inquiryType}
                  onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                  className="w-full bg-white border border-vellora-200 px-3 py-2 text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
                >
                  <option value="Styling">Personal Styling & Fit Advisory</option>
                  <option value="Orders">Order Tracking & Fulfillment</option>
                  <option value="Returns">Concierge Returns & Exchanges</option>
                  <option value="Bespoke">Bespoke Trunk Show Inquiries</option>
                </select>
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-white border border-vellora-200 px-3 py-2 text-vellora-900 focus:outline-none focus:border-vellora-900 rounded-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-vellora-900 text-white py-3 px-4 text-xs uppercase tracking-luxury font-semibold hover:bg-vellora-800 transition rounded-none"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
