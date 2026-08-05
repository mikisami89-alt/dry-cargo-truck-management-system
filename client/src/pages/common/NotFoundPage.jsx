import { Link } from "react-router-dom";

import { ROUTES } from "@/utils/constants";

export function NotFoundPage() {
  return (
    <section className="page centered">
      <h1>Page not found</h1>
      <p>
        <Link to={ROUTES.HOME}>Return home</Link>
      </p>
    </section>
  );
}
