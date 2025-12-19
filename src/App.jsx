import { useEffect, useState } from "react";
import "./App.css";

export default function Gallery() {
  
  const [images, setImages] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const PER_PAGE = 12;
  const API_KEY = "IRPA65C8gDYw9GUgpmt91YLc5Eq7tlBIY9UFcTaGILw";

  // Descargar usando blob (descarga real)
  const handleDownload = async (url) => {
    try {
      const response = await fetch(url); // Obtener la imagen como blob, no solo redirigir
      const blob = await response.blob(); // Convertir la respuesta a blob
      
      const link = document.createElement("a"); // Crear un enlace temporal para la descarga
      link.href = URL.createObjectURL(blob); // Crear una URL para el blob obtenido
      link.download = "imagen-unsplash.jpg"; // Nombre del archivo a descargar 
      document.body.appendChild(link); // Añadir el enlace al DOM 
      link.click(); // Simular el clic para iniciar la descarga 
      link.remove(); // Limpiar el enlace temporal
    } catch (error) {
      console.error("Error al descargar:", error);
    }
};

  useEffect(() => {
    async function loadImages() {
      try {
        setLoading(true); // Iniciar carga, limpiar errores, etc. 
        setError("");

        let url = "";

        // 1. Sin búsqueda → imágenes por defecto
        if (!search.trim()) {
          url = `https://api.unsplash.com/photos?page=${page}&per_page=${PER_PAGE}&client_id=${API_KEY}`;
        } else {
          url = `https://api.unsplash.com/search/photos?query=${search}&page=${page}&per_page=${PER_PAGE}&client_id=${API_KEY}`;
        } // 2. Con búsqueda → search API

        const res = await fetch(url);
        if (!res.ok) {
          throw new Error("Error al obtener imágenes");
        }

        const data = await res.json();
        console.log(data);
        if (!search.trim()) {
          // Lista normal sin search
          setImages(data);
          setTotalPages(20); // ejemplo: Unsplash tiene muchas páginas
        } else {
          // Resultados de búsqueda
          setImages(data.results);
          setTotalPages(Math.ceil(data.total / PER_PAGE));
        }

      } catch (err) {
        console.error(err);
        setError("Hubo un error al cargar las imágenes.");
      } finally {
        setLoading(false);
      }
    }

    loadImages();
  }, [page, search]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1); // Resetear a la página 1 en nueva búsqueda, si aplica, aunque useEffect ya maneja el cambio de search, no es estrictamente necesario aquí.
  };

  return (
    <div className="container">
      <div className="header">
        <form onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Buscar imágenes..."
            value={search} // Controlar el valor del input, no solo el onChange, para mantener el estado sincronizado, aunque no es estrictamente necesario.
            onChange={(e) => setSearch(e.target.value)} // Actualizar el estado de búsqueda, no solo en submit, para permitir búsquedas dinámicas.
          />
          <button type="submit">Buscar</button>
        </form>
      </div>

      {loading && <p>Cargando...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {!loading && !error && (
        <div className="div-images">
          {images.map((img) => (
            <div key={img.id}>
              <img
                src={img.urls?.small}
                alt={img.alt_description}
              />
              <button className="download-button" onClick={() => handleDownload(img.urls.full)}>
                {/* Ícono SVG */}
                <svg
                  width="22"
                  height="22"
                  fill="black"
                  viewBox="0 0 24 24"
                >
                  <title>Descargar</title>
                  <path d="M5 20h14v-2H5v2zm7-18L5.33 9h3.34v6h5.66V9h3.34L12 2z" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && (
        <div className="div-button">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Prev
          </button>

          <span style={{ margin: "0 10px" }}>
            Página {page} de {totalPages}
          </span>

          <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
