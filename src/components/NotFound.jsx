import React from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';

const NotFound = () => {
  return (
    <div className="notfound-container">
      <Helmet>
        <title>404 | Page Not Found</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <motion.h1
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="notfound-code gradient-text"
      >
        404
      </motion.h1>
      <p className="notfound-text">Lost in space.</p>
      <p className="notfound-subtext">
        The page you're looking for drifted out of orbit.
      </p>
      <a href="/" className="btn btn-primary">
        Take Me Home
      </a>
    </div>
  );
};

export default NotFound;
