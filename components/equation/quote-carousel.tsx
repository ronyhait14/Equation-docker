"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const INVESTMENT_QUOTES = [
  {
    text: 'The stock market is a device for transferring money from the impatient to the patient.',
    author: "Warren Buffett",
  },
  {
    text: 'The big money is not in the buying and selling, but in the waiting.',
    author: "Charlie Munger",
  },
  {
    text: 'In the short run, the market is a voting machine but in the long run, it is a weighing machine.',
    author: "Benjamin Graham",
  },
  {
    text: 'Know what you own, and know why you own it.',
    author: "Peter Lynch",
  },
  {
    text: 'He who lives by the crystal ball will eat shattered glass.',
    author: "Ray Dalio",
  },
  {
    text: 'The way to make money is to buy when blood is running in the streets.',
    author: "John D. Rockefeller",
  },
  {
    text: "It's not whether you're right or wrong, but how much money you make when you're right and how much you lose when you're wrong.",
    author: "George Soros",
  },
  {
    text: "You can't predict, but you can prepare.",
    author: "Howard Marks",
  },
  {
    text: "Risk comes from not knowing what you're doing.",
    author: "Seth Klarman",
  },
  {
    text: "Never invest in a business you cannot understand.",
    author: "Warren Buffett",
  },
];

export function QuoteCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % INVESTMENT_QUOTES.length);
    }, 7000); // 7 seconds

    return () => clearInterval(interval);
  }, []);

  const currentQuote = INVESTMENT_QUOTES[currentIndex];

  return (
    <div className="w-full px-4 py-6 mb-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center space-y-2"
        >
          <blockquote className="text-lg md:text-2xl font-light text-gray-700 italic leading-relaxed tracking-wide">
            "{currentQuote.text}"
          </blockquote>
          <footer className="text-sm font-medium text-gray-500 pt-2">
            — {currentQuote.author}
          </footer>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
