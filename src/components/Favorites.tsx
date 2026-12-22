import React, { useEffect, useState } from "react";

function loadFavorites(): string[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem("favorites") ?? "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

type Props = {
  from: string;
  to: string;
  onSelect: (code: string) => void;
};

export default function Favorites({ from, to, onSelect }: Props) {
  const [codes, setCodes] = useState<string[]>(loadFavorites);
  const isSaved = codes.includes(to);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(codes));
  }, [codes]);

  const toggle = () => {
    setCodes(isSaved ? codes.filter((code) => code !== to) : [...codes, to]);
  };

  return (
    <section className="card">
      <h2>Favorites</h2>
      <button type="button" onClick={toggle}>
        {isSaved ? `Remove ${to} from favorites` : `Add ${to} to favorites`}
      </button>
      {codes.length === 0 ? (
        <p>No favorites yet</p>
      ) : (
        <p>
          {codes.map((code) => (
            <React.Fragment key={code}>
              <button
                type="button"
                disabled={code === from}
                onClick={() => onSelect(code)}
              >
                {code}
              </button>{" "}
            </React.Fragment>
          ))}
        </p>
      )}
    </section>
  );
}
