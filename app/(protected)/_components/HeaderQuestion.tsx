"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const questions = [
  "What will you design today?",
  "Ready to create something amazing?",
  "What's your next big idea?",
  "Let's bring your vision to life",
  "What would you like to create?",
];

export function HeaderQuestion() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % questions.length);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-12 md:h-14 flex items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.h2
          key={currentIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.4 }}
          className="text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground text-center"
        >
          {questions[currentIndex]}
        </motion.h2>
      </AnimatePresence>
    </div>
  );
}
