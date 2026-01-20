import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet';

const NotFound = () => {
  return (
    <div style={styles.container}>
      {/* 2. Add Helmet here */}
      <Helmet>
        <title>404 | Page Not Found</title>
        <meta name="robots" content="noindex" /> {/* Tells Google not to rank this error page */}
      </Helmet>

      <motion.h1 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        style={styles.code}
      >
        404
      </motion.h1>
      {/* ... rest of your 404 code ... */}
    </div>
  );
};


const styles = {
  container: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'var(--gray-50)',
    textAlign: 'center',
    padding: '20px'
  },
  code: {
    fontSize: '8rem',
    fontWeight: '800',
    color: 'var(--primary-indigo)',
    margin: 0,
    textShadow: '5px 5px 0px rgba(0,0,0,0.1)'
  },
  text: {
    fontSize: '2rem',
    color: 'var(--text-dark)',
    marginBottom: '1rem'
  },
  subtext: {
    color: 'var(--text-medium)',
    marginBottom: '2rem'
  },
  button: {
    padding: '12px 24px',
    backgroundColor: 'var(--primary-indigo)',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    transition: 'transform 0.2s'
  }
};

export default NotFound;