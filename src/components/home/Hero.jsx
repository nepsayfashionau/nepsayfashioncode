import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

function Hero() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef(null);

  // 5 Constant Images for both themes
  const images = [
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1600&auto=format",
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600&auto=format",
    "https://images.unsplash.com/photo-1539109132374-348214a3c21d?w=1600&auto=format",
    "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1600&auto=format",
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&auto=format",
  ];

  const next = () => setCurrent((prev) => (prev + 1) % images.length);
  const prev = () => setCurrent((prev) => (prev - 1 + images.length) % images.length);

  /* ================================
      KEYBOARD NAVIGATION
  ================================ */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  /* ================================
      AUTO SLIDE
  ================================ */
  useEffect(() => {
    if (paused) return;
    intervalRef.current = setInterval(next, 5000);
    return () => clearInterval(intervalRef.current);
  }, [paused]);

  const imageVariants = {
    initial: { opacity: 0, scale: 1.1 },
    animate: { opacity: 1, scale: 1, transition: { duration: 1.2 } },
    exit: { opacity: 0, scale: 0.95, transition: { duration: 0.8 } },
  };

  return (
    <section
      className="relative h-screen w-full overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ================= BACKGROUND & SWIPE ================= */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={current}
          variants={imageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={(e, { offset, velocity }) => {
            const swipe = offset.x;
            if (swipe < -100) next();
            else if (swipe > 100) prev();
          }}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
          style={{
            backgroundImage: `url(${images[current]})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Constant Dark Overlay for readability in both themes */}
          <div className="absolute inset-0 bg-black/40" />
        </motion.div>
      </AnimatePresence>

      {/* ================= CONTENT ================= */}
      <div className="relative z-10 flex h-full items-center justify-center px-6 text-center pointer-events-none">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="max-w-4xl pointer-events-auto"
        >
          <span className="inline-block mb-4 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-[0.2em] bg-[var(--color-primary)] text-white">
            New Arrival 2026
          </span>

          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black mb-6 text-white leading-tight">
            MODERN <br /> REVOLUTION
          </h1>

          <p className="text-lg sm:text-xl mb-10 text-gray-200 max-w-2xl mx-auto">
            Experience the fusion of Nepalese heritage and contemporary high-fashion.
          </p>

          <Link
            to="/shop"
            className="inline-flex items-center gap-3 px-10 py-4 rounded-full font-bold bg-white text-black hover:bg-[var(--color-primary)] hover:text-white transition-all duration-300"
          >
            Explore Shop <ArrowRight size={20} />
          </Link>
        </motion.div>
      </div>

      {/* ================= INDICATOR DOTS ================= */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3 z-20">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === current ? "w-10 bg-[var(--color-primary)]" : "w-4 bg-white/30"
            }`}
          />
        ))}
      </div>

      {/* Helper text for Desktop users */}
      <div className="absolute bottom-10 right-10 hidden lg:block text-white/30 text-[10px] uppercase tracking-widest font-medium">
        Use Keyboard Arrows to Navigate
      </div>
    </section>
  );
}

export default Hero;