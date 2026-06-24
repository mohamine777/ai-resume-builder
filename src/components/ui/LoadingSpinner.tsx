/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

const MESSAGES = [
  'Analyzing resume details...',
  'Extracting core competencies...',
  'Evaluating ATS standards for target roles...',
  'Generating high-yielding keywords...',
  'Polishing professional summary introduction...',
  'Optimizing achievement-backed bullet points...',
  'Structuring clean markdown layout...'
];

export default function LoadingSpinner({ 
  message,
  rotateMessages = false 
}: { 
  message?: string;
  rotateMessages?: boolean;
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!rotateMessages) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [rotateMessages]);

  const displayMessage = message || (rotateMessages ? MESSAGES[index] : 'Loading App components...');

  return (
    <div id="loading-spinner-container" className="flex flex-col items-center justify-center p-8 text-center">
      <div className="relative flex items-center justify-center w-16 h-16">
        {/* Outer animated gradient ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
          className="absolute w-full h-full rounded-full border-4 border-zinc-100 dark:border-zinc-800 border-t-indigo-600 dark:border-t-indigo-400"
        />
        {/* Inner pulsing energy source */}
        <motion.div
          animate={{ scale: [0.8, 1.1, 0.8] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          className="w-6 h-6 rounded-full bg-indigo-500/20 dark:bg-indigo-400/20 border border-indigo-500"
        />
      </div>
      
      <div className="mt-6 min-h-[30px] flex items-center justify-center">
        <motion.p
          key={displayMessage}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.3 }}
          className="text-sm font-medium text-zinc-600 dark:text-zinc-400 font-sans tracking-tight"
        >
          {displayMessage}
        </motion.p>
      </div>
    </div>
  );
}
