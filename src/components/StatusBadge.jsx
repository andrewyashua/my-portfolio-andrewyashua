import React from 'react';
import { FaMapMarkerAlt, FaLaptopCode } from 'react-icons/fa';
import { motion } from 'framer-motion';

const StatusBadge = () => {
  return (
    <motion.div
      className="status-card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      <div className="status-item">
        <div className="status-icon pulse-green">
          <FaLaptopCode />
        </div>
        <div className="status-text">
          <span className="label">Currently Building</span>
          <span className="value">Camply 🦉</span>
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

    </motion.div>
  );
};

export default StatusBadge;
