
import React, { useState } from 'react';
import { FaPaperPlane, FaCopy, FaCheck } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Contact = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText('andrewyashua@gmail.com'); // Replace with your email
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="contact" className="section py-20 bg-white">
      <div className="container max-w-4xl mx-auto px-4">
        
        <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Let's Connect</h2>
            <p className="text-lg text-gray-600">
                Have a project in mind or just want to say hi? <br />
                I'm currently open to new opportunities.
            </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-start">
            
            {/* Left: Info & Direct Action */}
            <div className="space-y-8">
                <div className="bg-indigo-50 p-6 rounded-2xl">
                    <h3 className="font-bold text-indigo-900 mb-2">Email me directly</h3>
                    <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-indigo-100">
                        <span className="text-gray-600 font-mono text-sm">your.email@example.com</span>
                        <button 
                            onClick={handleCopy}
                            className="text-indigo-600 hover:text-indigo-800 transition-colors"
                            title="Copy Email"
                        >
                            {copied ? <FaCheck /> : <FaCopy />}
                        </button>
                    </div>
                </div>

                <div>
                    <h3 className="font-bold text-gray-900 mb-2">Based in</h3>
                    <p className="text-gray-600">Abuja, Nigeria 🇳🇬</p>
                    <p className="text-sm text-gray-400 mt-1">Available for Remote Work</p>
                </div>
            </div>

            {/* Right: Clean Form */}
            <form action="https://formspree.io/f/xzzvwozw" method="POST" className="space-y-6">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input 
                        type="text" 
                        id="name" 
                        name="name" 
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                        placeholder="John Doe"
                    />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input 
                        type="email" 
                        id="email" 
                        name="email" 
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                        placeholder="john@example.com"
                    />
                </div>
                <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                    <textarea 
                        id="message" 
                        name="message" 
                        rows="4" 
                        required
                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                        placeholder="Tell me about your project..."
                    ></textarea>
                </div>

                <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" 
                    className="w-full py-3 px-6 bg-indigo-600 text-white font-bold rounded-lg shadow-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                >
                    Send Message <FaPaperPlane className="text-sm" />
                </motion.button>
            </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;


