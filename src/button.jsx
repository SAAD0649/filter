// MovieWithPagination.jsx
import React, { useEffect, useState, useRef } from "react";


const API_KEY ="ab9727aaadb489b26ba90712ebb6ae31";
const BASE = "https://api.themoviedb.org/3";

export default function MovieWithPagination() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1); // page courante
  const [movies, setMovies] = useState([]);
  const [totalPages, setTotalPages] = useState(1); // total_pages renvoyé par TMDb
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // debounce
  const searchRef = useRef(null);

  // fonction de fetch (gère recherche vs discover)
  async function fetchMovies(q, pageNum = 1) {
    if (!API_KEY) {
      setError("Clé TMDb manquante. Mettre REACT_APP_TMDB_KEY dans .env.local");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const encoded = encodeURIComponent(q);
      const url =
        q && q.trim() !== ""
          ? `${BASE}/search/movie?api_key=${API_KEY}&language=fr-FR&query=${encoded}&page=${pageNum}&include_adult=false`
          : `${BASE}/discover/movie?api_key=${API_KEY}&language=fr-FR&page=${pageNum}&sort_by=popularity.desc`;

      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setMovies(json.results || []);
      // TMDb renvoie total_pages; limite souvent (ex: 1000)
      setTotalPages(Math.max(1, json.total_pages || 1));
      setLoading(false);
    } catch (err) {
      setError(err.message || "Erreur réseau");
      setLoading(false);
    }
  }

  // useEffect pour déclencher fetch quand query ou page change (avec debounce pour query)
  useEffect(() => {
    // si query change, reset page à 1
    setPage(1);
  }, [query]);

  useEffect(() => {
    // debounce pour éviter trop de requêtes quand on tape
    clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      fetchMovies(query, page);
    }, 300);

    return () => clearTimeout(searchRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, page]); // fetch quand query OU page change

  // handlers pagination
  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => Math.min(totalPages, p + 1));
  const jumpTo = (n) => setPage(() => Math.min(Math.max(1, n), totalPages));

  return (
    <div style={{ maxWidth: 1100, margin: "24px auto", padding: 16 }}>
      <h2 style={{ margin: 0 }}>🔎 Rechercher des films (TMDb) — Pagination</h2>

      <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center" }}>
        <input
          placeholder="Tape un titre..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, padding: 8, borderRadius: 8, border: "1px solid #ddd" }}
        />
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => { setQuery(""); setPage(1); }} style={{ padding: "8px 10px" }}>
            Reset
          </button>
        </div>
      </div>

      <div style={{ marginTop: 14 }}>
        {loading ? (
          <p style={{ color: "#666" }}>Chargement…</p>
        ) : error ? (
          <p style={{ color: "crimson" }}>Erreur : {error}</p>
        ) : movies.length === 0 ? (
          <p style={{ color: "#666" }}>Aucun film trouvé.</p>
        ) : (
          <>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
              gap: 12
            }}>
              {movies.map(m => (
                <div key={m.id} style={{ background: "#111", color: "#fff", borderRadius: 8, overflow: "hidden" }}>
                  <img
                    src={m.poster_path ? `https://image.tmdb.org/t/p/w300${m.poster_path}` : "https://via.placeholder.com/300x450?text=No+Image"}
                    alt={m.title}
                    style={{ width: "100%", height: 240, objectFit: "cover", display: "block" }}
                  />
                  <div style={{ padding: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{m.title}</div>
                    <div style={{ fontSize: 13, color: "#ccc" }}>⭐ {m.vote_average ?? "N/A"}</div>
                    <div style={{ fontSize: 12, color: "#999" }}>{m.release_date?.slice(0,4) ?? ""}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination controls */}
            <div style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", marginTop: 16 }}>
              <button onClick={goPrev} disabled={page <= 1}>
                ← Précédent
              </button>

              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <span>Page</span>
                <input
                  type="number"
                  value={page}
                  onChange={(e) => jumpTo(Number(e.target.value))}
                  style={{ width: 70, textAlign: "center", padding: 6, borderRadius: 6 }}
                  min={1}
                  max={totalPages}
                />
                <span>/ {totalPages}</span>
              </div>

              <button onClick={goNext} disabled={page >= totalPages}>
                Suivant →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

