import { motion, type HTMLMotionProps } from "framer-motion";

import { easeOutExpo } from "./motion";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
};

export function Reveal({ children, className, delay = 0, ...rest }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-72px" }}
      transition={{ duration: 0.55, ease: easeOutExpo, delay }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
