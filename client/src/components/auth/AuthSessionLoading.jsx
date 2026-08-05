import { motion } from "framer-motion";



/**

 * Full-viewport session restore (industrial dark) — avoids login flash while validating JWT.

 */

export function AuthSessionLoading({ fullScreen = false }) {

  const rootClass = fullScreen

    ? "auth-session-loading auth-session-loading--fullscreen"

    : "auth-session-loading";



  return (

    <motion.div

      className={rootClass}

      role="status"

      aria-live="polite"

      aria-label="Restoring session"

      initial={{ opacity: 0 }}

      animate={{ opacity: 1 }}

      transition={{ duration: 0.35, ease: "easeOut" }}

    >

      <motion.div

        className="auth-session-loading__panel"

        initial={{ opacity: 0, y: 8 }}

        animate={{ opacity: 1, y: 0 }}

        transition={{ duration: 0.4, delay: 0.08 }}

      >

        <div className="auth-session-loading__spinner" aria-hidden />

        <p className="auth-session-loading__title">Restoring session</p>

        <p className="auth-session-loading__sub">Verifying secure credentials…</p>

      </motion.div>

    </motion.div>

  );

}


