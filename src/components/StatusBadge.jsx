import React from 'react';
import { FaSpotify, FaMapMarkerAlt, FaLaptopCode } from 'react-icons/fa';
import { motion } from 'framer-motion';

const StatusBadge = () => {
  return (
    <motion.div 
      className="status-card"
      initial={{ opacity: 0, x: -50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1 }}
    >
      <div className="status-item">
        <div className="status-icon pulse-green">
            <FaLaptopCode />
        </div>
        <div className="status-text">
            <span className="label">Currently Building</span>
            <span className="value">Weather App 🌤️</span>
        </div>
      </div>

      <div className="status-item">
        <div className="status-icon color-red">
            <FaMapMarkerAlt />
        </div>
        <div className="status-text">
            <span className="label">Location</span>
            <span className="value">Abuja, Nigeria 🇳🇬</span>
        </div>
      </div>

      <div className="status-item spotify">
        <div className="status-icon color-spotify spin-slow">
            <FaSpotify />
        </div>
        <div className="status-text">
            <span className="label">Listening to</span>
            <span className="value">Burna Boy - City Boys 🎵</span>
        </div>
      </div>
    </motion.div>
  );
};

export default StatusBadge;