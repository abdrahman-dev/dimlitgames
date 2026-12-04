import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export function RemnantAtmosphere() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const darkenOpacity = useTransform(scrollYProgress, [0, 1], [0.04, 0.62]);
  const vignetteOpacity = useTransform(scrollYProgress, [0, 1], [0.35, 0.78]);
  const vignetteScale = useTransform(scrollYProgress, [0, 1], [1, 1.16]);

  return (
    <div className="remnant-atmosphere" aria-hidden="true">
      <motion.div
        className="remnant-darken"
        style={reduced ? { opacity: 0.12 } : { opacity: darkenOpacity }}
      />
      <motion.div
        className="remnant-page-vignette"
        style={
          reduced
            ? { opacity: 0.4 }
            : { opacity: vignetteOpacity, scale: vignetteScale }
        }
      />
      <div className="remnant-page-scanlines" />
      <div className="remnant-grain" />
    </div>
  );
}
