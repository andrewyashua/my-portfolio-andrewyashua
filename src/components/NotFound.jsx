import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';
import { FaArrowLeft } from 'react-icons/fa';

const NotFound = () => {
  return (
    <div className="notfound-container">
      <Helmet>
        <title>404 // ROUTE NOT FOUND — Andrew Yashua</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <div className="container text-center">
        <span className="section-meta font-mono" style={{ justifyContent: 'center' }}>
          [ERROR 404 // INVALID ROUTE]
        </span>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="notfound-code font-display"
        >
          404
        </motion.h1>

        <p className="notfound-title font-display">
          NOTHING SHIPPED <span className="accent-word">HERE</span>.
        </p>

        <p className="notfound-desc font-mono">
          You wandered into an unmapped coordinate. There is no code or design on this endpoint.
        </p>

        <div style={{ marginTop: '32px' }}>
          <a href="/" className="btn-solid font-mono">
            <FaArrowLeft className="icon-left" /> RETURN TO LAB &amp; ARCHIVE
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
