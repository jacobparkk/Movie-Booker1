import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900/50 text-center p-4 text-gray-500 text-sm">
      <p>&copy; {new Date().getFullYear()} CineBook Pro. All rights reserved.</p>
      <p>A demonstration project for CSCI 4050.</p>
    </footer>
  );
};

export default Footer;
