import { Link } from "lucide-react";

export const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <h1 className="text-4xl font-bold">404 -- Page introuvable.</h1>
      <Link to="/" className="text-blue-500 hover:underline">
        Retour à l'accueil
      </Link>
    </div>
  );
};
