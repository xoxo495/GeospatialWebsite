import {
  MapContainer,
  TileLayer,
  GeoJSON,
  useMap,
  ScaleControl,
} from "react-leaflet";
import { useEffect, useState } from "react";
import L from "leaflet";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function MapGrid() {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // Membuat Grid Layer Kustom untuk Garis Lintang (Latitude) & Bujur (Longitude)
    const LatLngGrid = L.GridLayer.extend({
      createTile: function (coords) {
        const tile = document.createElement("div");
        tile.style.outline = "1px dashed rgba(0, 0, 0, 0.15)"; // Garis grid tipis
        tile.style.display = "flex";
        tile.style.alignItems = "flex-end";
        tile.style.justifyContent = "flex-start";
        tile.style.padding = "4px";
        tile.style.color = "rgba(0, 0, 0, 0.4)";
        tile.style.fontSize = "10px";
        tile.style.fontFamily = "monospace";

        // Menghitung estimasi koordinat berdasarkan ukuran tile dan zoom
        const nwPoint = coords.scaleBy(this.getTileSize());
        const nwLatLng = map.unproject(nwPoint, coords.z);

        // Format tampilan teks koordinat lintang dan bujur
        const lat = nwLatLng.lat.toFixed(4);
        const lng = nwLatLng.lng.toFixed(4);
        tile.innerHTML = `${lat}°, ${lng}°`;

        return tile;
      },
    });

    const gridLayer = new LatLngGrid({
      tileSize: 256,
      opacity: 0.8,
      zIndex: 500, // Berada di bawah objek GeoJSON agar tidak menghalangi klik
    });

    gridLayer.addTo(map);

    // Bersihkan grid saat komponen dibongkar (unmount)
    return () => {
      map.removeLayer(gridLayer);
    };
  }, [map]);

  return null;
}

// 🔹 Komponen untuk zoom otomatis ke layer aktif
function FitToLayer({ layers, activeLayers }) {
  const map = useMap();

  useEffect(() => {
    if (!map || activeLayers.length === 0) return;

    // Ambil semua GeoJSON dari layer aktif
    const activeGeoJSONs = layers
      .flatMap((mapItem) =>
        mapItem.layers.filter((l) => activeLayers.includes(l.nama_layer)),
      )
      .map((l) => l.geojson_data)
      .filter(Boolean);

    if (activeGeoJSONs.length === 0) return;

    const group = L.featureGroup(
      activeGeoJSONs.map((geojson) => L.geoJSON(geojson)),
    );

    const bounds = group.getBounds();

    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        padding: [80, 80], // sedikit ruang di tepi
        maxZoom: 17, // zoom maksimum, masih kelihatan detail tapi tidak terlalu dekat
      });
    }
  }, [activeLayers, layers, map]);

  return null;
}

// 🔹 Komponen Basemap Switcher — ini yang mengatur layer dasar
function BasemapSwitcher({ basemap }) {
  const map = useMap();

  useEffect(() => {
    let tileLayer;

    if (basemap === "satellite") {
      tileLayer = L.tileLayer(
        "https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
        {
          maxZoom: 20,
          subdomains: ["mt0", "mt1", "mt2", "mt3"],
          attribution: "&copy; Google Satellite",
        },
      );
    } else if (basemap === "none") {
      // 🔹 Basemap kosong (warna putih)
      const pane = map.getPane("tilePane");
      if (pane) pane.style.background = "#ffffff"; // putih polos
      tileLayer = null;
    } else {
      tileLayer = L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          maxZoom: 19,
          attribution: "&copy; OpenStreetMap",
        },
      );
    }

    if (tileLayer) tileLayer.addTo(map);

    return () => {
      if (tileLayer) map.removeLayer(tileLayer);
      const pane = map.getPane("tilePane");
      if (pane) pane.style.background = ""; // reset kalau ganti basemap
    };
  }, [basemap, map]);

  return null;
}

function WebGIS() {
  const [layers, setLayers] = useState([]);
  const [activeLayers, setActiveLayers] = useState([]);
  const [selectedFeature, setSelectedFeature] = useState(null);
  // const { t } = useTranslation();
  const [basemap, setBasemap] = useState("normal");
  const [beritaList, setBeritaList] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [selectedLocationName, setSelectedLocationName] = useState("");
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/user/webGis")
      .then((res) => res.json())
      .then((data) => {
        if (!data.gis) return;

        const groupedMaps = data.gis.map((map) => ({
          id: map.id,
          nama_peta: map.nama_peta,
          deskrip_peta: map.deskrip_peta,
          location_id: map.location_id, // 👈 Simpan location_id di state maps
          location_name: map.location_name, // 👈 Simpan location_name di state maps
          layers: map.layers.map((layer) => ({
            id: layer.id,
            nama_layer: layer.nama_layer,
            geojson_data: JSON.parse(layer.geojson),
          })),
        }));

        setLayers(groupedMaps);

        const allLayerNames = groupedMaps.flatMap((m) =>
          m.layers.map((l) => l.nama_layer),
        );
        setActiveLayers(allLayerNames);
      });
  }, []);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/user/berita", {
      headers: {
        Accept: "application/json",
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        console.log("Data Berita User dari API:", data);
        if (data && data.berita) {
          setBeritaList(data.berita);
        } else if (Array.isArray(data)) {
          setBeritaList(data);
        }
      })
      .catch((error) => {
        console.error("Gagal mengambil data berita user:", error);
      });
  }, []);

  // Toggle layer aktif/nonaktif
  const toggleLayer = (layerName) => {
    setActiveLayers((prev) =>
      prev.includes(layerName)
        ? prev.filter((name) => name !== layerName)
        : [...prev, layerName],
    );
  };

  // Contoh inisialisasi state di komponen utama
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="container-fluid p-0" style={{ height: "100vh" }}>
      {/* NAVBAR */}
      {/* NAVBAR */}
      <nav
        className="navbar bg-light border-bottom shadow-sm"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          height: "56px",
        }}
      >
        <div className="container-fluid px-3">
          <div className="d-flex align-items-center w-100">
            {/* 1. Tombol Kembali (Paling Kiri) */}
            <button
              onClick={() => window.history.back()}
              className="btn btn-link text-dark p-0 me-3 d-flex align-items-center text-decoration-none"
              title="Kembali ke halaman sebelumnya"
              style={{ width: "32px", height: "32px" }}
            >
              {/* Menggunakan SVG Bawaan jika ikon bi-arrow-left belum ke-load */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="currentColor"
                className="bi bi-arrow-left-short"
                viewBox="0 0 16 16"
              >
                <path
                  fillRule="evenodd"
                  d="M12 8a.5.5 0 0 1-.5.5H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5H11.5a.5.5 0 0 1 .5.5z"
                />
              </svg>
            </button>

            {/* 2. Judul Peta */}
            <span
              className="navbar-brand fw-semibold text-uppercase m-0"
              style={{ fontSize: "1rem" }}
            >
              Informasi Spasial
            </span>
          </div>
        </div>
      </nav>

      {/* KONTEN */}
      <div className="row g-0" style={{ height: "100vh", paddingTop: "56px" }}>
        {/* SIDEBAR */}
        <div
          className={`col-12 col-md-3 col-lg-2 bg-white p-4 border-end shadow-sm ${
            isSidebarOpen ? "d-block" : "d-none"
          } d-md-block`}
          id="sidebar"
          style={{
            overflowY: "auto",
            height:
              window.innerWidth < 768
                ? "calc(100vh - 56px)"
                : "calc(100vh - 56px)",
            position: "fixed",
            top: "56px",
            left: 0,
            zIndex: 1000, // Naikkan sedikit z-index di atas kontrol peta bawaan Leaflet
            width: window.innerWidth < 768 ? "100%" : "", // Buat full screen di mobile agar fokus mengatur layer
          }}
        >
          <div className="d-flex justify-content-end d-md-none mb-3">
            <button
              className="btn-close"
              onClick={toggleSidebar}
              aria-label="Close"
            ></button>
          </div>
          {/* 📋 SEKSI LAYER MANAGEMENT */}
          <div className="mb-4">
            {/* Header Seksi - Klik untuk collapse isi layer */}
            <div
              className="d-flex justify-content-between align-items-center mb-3"
              data-bs-toggle="collapse"
              data-bs-target="#collapseLayerCard"
              style={{ cursor: "pointer" }}
            >
              <span
                className="text-dark fw-bold text-uppercase tracking-wider"
                style={{ fontSize: "0.85rem", letterSpacing: "0.5px" }}
              >
                <i className="bi bi-layers-half me-2 text-secondary"></i>{" "}
                Tampilkan Layer
              </span>
              <i className="bi bi-chevron-down text-muted small"></i>
            </div>

            {/* Isi List Layer */}
            <div className="collapse show" id="collapseLayerCard">
              {layers.map((mapItem, mapIndex) => {
                // 1. Ambil semua nama layer anak dalam group peta saat ini
                const childLayerNames = mapItem.layers.map((l) => l.nama_layer);

                // 2. Evaluasi apakah seluruh layer anak di group ini sedang aktif semuanya
                const isAllGroupLayersActive = childLayerNames.every((name) =>
                  activeLayers.includes(name),
                );

                // 3. Handler ketika Checkbox Induk Peta diklik
                const toggleGroupMap = () => {
                  if (isAllGroupLayersActive) {
                    // Jika semuanya aktif, bersihkan seluruh layer anak dari group ini
                    setActiveLayers((prev) =>
                      prev.filter((name) => !childLayerNames.includes(name)),
                    );
                  } else {
                    // Jika belum aktif semua, tambahkan seluruh layer anak yang belum ada
                    setActiveLayers((prev) => {
                      const filtered = prev.filter(
                        (name) => !childLayerNames.includes(name),
                      );
                      return [...filtered, ...childLayerNames];
                    });
                  }
                };

                return (
                  <div key={mapIndex} className="mb-4 ps-1">
                    {/* 🗺️ Checkbox Induk (Nama Group Peta) */}
                    <div className="form-check d-flex align-items-center ps-0 mb-2">
                      <input
                        className="form-check-input m-0"
                        type="checkbox"
                        id={`group-map-${mapIndex}`}
                        checked={isAllGroupLayersActive}
                        onChange={toggleGroupMap}
                        style={{
                          width: "1.1rem",
                          height: "1.1rem",
                          cursor: "pointer",
                          accentColor: "#F16022",
                        }}
                      />
                      <label
                        className="form-check-label ms-2 text-secondary fw-bold text-uppercase user-select-none"
                        htmlFor={`group-map-${`group-map-${mapIndex}`}`}
                        style={{
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          letterSpacing: "0.5px",
                        }}
                      >
                        {mapItem.nama_peta}
                      </label>
                    </div>

                    {/* Daftar Checkbox Layer Anak (Diberi ps-3 agar menjorok ke dalam) */}
                    <div className="d-flex flex-column gap-2 ps-3">
                      {mapItem.layers.map((layer, layerIndex) => (
                        <div
                          className="form-check d-flex align-items-center ps-0 m-0"
                          key={layerIndex}
                        >
                          <input
                            className="form-check-input m-0"
                            type="checkbox"
                            id={`layer-${mapIndex}-${layerIndex}`}
                            checked={activeLayers.includes(layer.nama_layer)}
                            onChange={() => toggleLayer(layer.nama_layer)}
                            style={{
                              width: "1.1rem",
                              height: "1.1rem",
                              cursor: "pointer",
                              accentColor: "#F16022",
                            }}
                          />
                          <label
                            className="form-check-label ms-2 text-dark user-select-none"
                            htmlFor={`layer-${mapIndex}-${layerIndex}`}
                            style={{
                              cursor: "pointer",
                              fontSize: "0.9rem",
                              fontWeight: "500",
                            }}
                          >
                            {layer.nama_layer}
                          </label>
                        </div>
                      ))}
                    </div>
                    {mapItem.deskrip_peta && (
                      <div
                        className="mt-2 p-2 bg-light rounded border border-dashed text-secondary"
                        style={{ fontSize: "0.8rem" }}
                      >
                        <div className="fw-bold text-dark mb-1">
                          <i className="bi bi-file-text me-1"></i> Deskripsi:
                        </div>
                        <p
                          className="m-0 text-muted"
                          style={{ textAlign: "justify", lineHeight: "1.3" }}
                        >
                          {mapItem.deskrip_peta}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}

              <hr className="text-muted opacity-25 my-4" />

              {/* 🗺️ SEKSI BASEMAP SELECTION */}
              <div className="ps-1">
                <div
                  className="text-dark fw-bold text-uppercase mb-3"
                  style={{ fontSize: "0.85rem", letterSpacing: "0.5px" }}
                >
                  Pilih Peta Dasar
                </div>

                <div className="d-flex flex-column gap-2">
                  {/* Radio Normal */}
                  <div className="form-check d-flex align-items-center ps-0 m-0">
                    <input
                      className="form-check-input m-0"
                      type="radio"
                      name="basemap"
                      id="normalMap"
                      value="normal"
                      checked={basemap === "normal"}
                      onChange={(e) => setBasemap(e.target.value)}
                      style={{
                        width: "1.1rem",
                        height: "1.1rem",
                        cursor: "pointer",
                        accentColor: "#F16022",
                      }}
                    />
                    <label
                      className="form-check-label ms-2 text-dark user-select-none"
                      htmlFor="normalMap"
                      style={{ cursor: "pointer", fontSize: "0.9rem" }}
                    >
                      Peta Biasa
                    </label>
                  </div>

                  {/* Radio Satellite */}
                  <div className="form-check d-flex align-items-center ps-0 m-0">
                    <input
                      className="form-check-input m-0"
                      type="radio"
                      name="basemap"
                      id="satelliteMap"
                      value="satellite"
                      checked={basemap === "satellite"}
                      onChange={(e) => setBasemap(e.target.value)}
                      style={{
                        width: "1.1rem",
                        height: "1.1rem",
                        cursor: "pointer",
                        accentColor: "#F16022",
                      }}
                    />
                    <label
                      className="form-check-label ms-2 text-dark user-select-none"
                      htmlFor="satelliteMap"
                      style={{ cursor: "pointer", fontSize: "0.9rem" }}
                    >
                      Google Satellite
                    </label>
                  </div>

                  {/* Radio None */}
                  <div className="form-check d-flex align-items-center ps-0 m-0">
                    <input
                      className="form-check-input m-0"
                      type="radio"
                      name="basemap"
                      id="noneMap"
                      value="none"
                      checked={basemap === "none"}
                      onChange={(e) => setBasemap(e.target.value)}
                      style={{
                        width: "1.1rem",
                        height: "1.1rem",
                        cursor: "pointer",
                        accentColor: "#F16022",
                      }}
                    />
                    <label
                      className="form-check-label ms-2 text-dark user-select-none"
                      htmlFor="noneMap"
                      style={{ cursor: "pointer", fontSize: "0.9rem" }}
                    >
                      Tanpa Peta Dasar
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <hr className="text-muted opacity-25 my-4" />
        </div>

        {/* MAP AREA */}
        <div
          className="col-12 col-md-9 col-lg-10 offset-md-3 offset-lg-2 p-0 d-flex flex-column"
          style={{
            height: "calc(100vh - 56px)",
          }}
        >
          {/* 🗺️ AREA PETA (Porsi sedang dan luas) */}
          <div style={{ height: "65%", width: "100%", position: "relative" }}>
            {/* Tombol Pemicu Layer - Hanya muncul di mobile */}
            <button
              className="btn btn-dark d-md-none position-fixed"
              onClick={toggleSidebar}
              style={{
                bottom: "20px",
                right: "20px",
                zIndex: 1050, // Pastikan berada di paling depan layar
                borderRadius: "50%",
                width: "55px",
                height: "55px",
                boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.3)",
                backgroundColor: "#F16022", // Menyesuaikan tema warna accent kamu
                border: "none",
              }}
            >
              <i className="bi bi-layers-half text-white fs-4"></i>
            </button>
            <MapContainer
              center={[-2.65, 120.45]}
              zoom={12}
              style={{ height: "100%", width: "100%" }}
              scrollWheelZoom={true}
            >
              <BasemapSwitcher basemap={basemap} />
              <ScaleControl
                position="bottomleft"
                imperial={false}
                metric={true}
              />
              <MapGrid />

              {layers.flatMap((mapItem) =>
                mapItem.layers
                  .filter((l) => activeLayers.includes(l.nama_layer))
                  .map((layer) => (
                    <GeoJSON
                      key={layer.id}
                      data={layer.geojson_data}
                      interactive={true}
                      style={(feature) => {
                        const props = feature?.properties || {};
                        const strokeColor = props?.color || "#3388ff";

                        // Cek apakah tipe data geometri mengandung unsur garis/Line
                        const isLine =
                          feature?.geometry?.type?.includes("Line") ||
                          feature?.geometry?.type?.includes("String");

                        // Jika garis, gunakan ketebalan yang lebih tipis (misal: 1.5 atau 2) saat di-zoom out agar tidak numpuk
                        const strokeWidth = isLine
                          ? 1.5
                          : (props?.strk_width ?? 1);
                        const strokeOpacity = props?.opacity ?? 1;

                        return {
                          color: strokeColor,
                          weight: strokeWidth,
                          opacity: strokeOpacity,
                          // PENTING: Jika data adalah garis, matikan fill-nya total agar tidak mengembang menutupi peta
                          fill: !isLine,
                          fillColor: isLine
                            ? "transparent"
                            : props?.color || "#3388ff",
                          fillOpacity: isLine ? 0 : (props?.opacity ?? 0.4),
                        };
                      }}
                      onEachFeature={(feature, layerEl) => {
                        const props = feature?.properties || {};

                        if (layerEl.options) {
                          layerEl.options.className = "custom-clickable-layer";
                        }

                        layerEl.on("click", (e) => {
                          // 1. Simpan data lokasi untuk Pop-up Berita Terkini
                          setSelectedLocationId(mapItem.location_id);
                          setSelectedLocationName(
                            mapItem.location_name || mapItem.nama_peta,
                          );

                          // 2. Wajib: Simpan data properti/feature untuk Tabel Atribut di bawah!
                          // Pastikan nama setter-nya sesuai dengan yang dipakai di tabel atribut kamu
                          setSelectedFeature(feature.properties || mapItem);
                        });

                        layerEl.on("mouseover", () => {
                          if (typeof layerEl.setStyle === "function") {
                            const isLine =
                              feature?.geometry?.type?.includes("Line") ||
                              feature?.geometry?.type?.includes("String");
                            const currentWidth = isLine
                              ? 1.5
                              : (props?.strk_width ?? 1);
                            layerEl.setStyle({
                              weight: currentWidth + 2,
                            });
                          }
                        });

                        layerEl.on("mouseout", () => {
                          if (typeof layerEl.setStyle === "function") {
                            const isLine =
                              feature?.geometry?.type?.includes("Line") ||
                              feature?.geometry?.type?.includes("String");
                            layerEl.setStyle({
                              weight: isLine ? 1.5 : (props?.strk_width ?? 1),
                            });
                          }
                        });
                      }}
                    />
                  )),
              )}
              <FitToLayer layers={layers} activeLayers={activeLayers} />
            </MapContainer>

            {/* pop up card */}
            {selectedLocationId && (
              <div
                className="card shadow-lg border-0 position-absolute"
                style={{
                  top: "20px",
                  right: "20px",
                  zIndex: 1000,
                  maxWidth: "360px",
                  width: "90%",
                  borderRadius: "12px",
                  overflow: "hidden",
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  backdropFilter: "blur(6px)",
                }}
              >
                {/* Header Pop-up */}
                <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center py-2 px-3">
                  <h6 className="m-0 fw-bold small text-truncate">
                    <i className="bi bi-newspaper me-2 text-warning"></i>
                    Berita Terkini — {selectedLocationName}
                  </h6>
                  <button
                    type="button"
                    className="btn-close btn-close-white btn-sm"
                    onClick={() => {
                      setSelectedLocationId(null);
                      setSelectedLocationName("");
                    }}
                  ></button>
                </div>

                {/* Body Pop-up */}
                {/* Body Pop-up */}
                <div
                  className="card-body p-2"
                  style={{
                    maxHeight: "360px", // Membatasi tinggi pop-up
                    overflowY: "auto", // Mengaktifkan scroll jika berita banyak
                  }}
                >
                  {(() => {
                    const filteredBerita = beritaList.filter(
                      (item) =>
                        Number(item.location_id) === Number(selectedLocationId),
                    );

                    if (filteredBerita.length === 0) {
                      return (
                        <p className="text-muted small text-center my-3">
                          Belum ada berita untuk lokasi ini.
                        </p>
                      );
                    }

                    return filteredBerita.map((berita) => {
                      // Ambil Judul & Deskripsi berdasarkan Bahasa
                      const isEn = i18n.language === "en";
                      const judul =
                        isEn && berita.judul_berita_en
                          ? berita.judul_berita_en
                          : berita.judul_berita_id;
                      const deskripsiRaw =
                        isEn && berita.deskripsi_berita_en
                          ? berita.deskripsi_berita_en
                          : berita.deskripsi_berita_id;
                      const deskripsiClean = deskripsiRaw
                        ? deskripsiRaw.replace(/<[^>]+>/g, "")
                        : "";

                      return (
                        <div
                          key={berita.uuid || berita.id}
                          className="card mb-2 border-0 shadow-sm bg-light overflow-hidden"
                          style={{ cursor: "pointer" }} // 👈 Indikator cursor hand
                          onClick={() =>
                            navigate(`/berita/selengkapnya/${berita.uuid}`)
                          } // 👈 Pindah halaman saat diklik
                        >
                          {/* d-flex untuk membuat gambar di kiri & teks di kanan */}
                          <div className="d-flex align-items-center">
                            {/* Gambar di sebelah kiri (Pendek & Memanjang) */}
                            {berita.image_berita && (
                              <img
                                src={`http://127.0.0.1:8000/Berita/${berita.image_berita}`}
                                alt={judul}
                                style={{
                                  width: "85px",
                                  height: "70px", // Ukuran dibuat pendek & pas di samping
                                  objectFit: "cover",
                                  flexShrink: 0,
                                }}
                              />
                            )}

                            {/* Teks di sebelah kanan */}
                            <div className="card-body p-2 min-w-0">
                              <h6
                                className="fw-bold text-dark mb-1 text-truncate"
                                style={{ fontSize: "13px" }}
                                title={judul}
                              >
                                {judul}
                              </h6>

                              <p
                                className="text-secondary mb-0 text-truncate"
                                style={{ fontSize: "11px" }}
                                title={deskripsiClean}
                              >
                                {deskripsiClean}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </div>

          {/* 📇 CARD INFORMASI (Ukuran sedang di bagian bawah) */}
          <div
            className="bg-white border-top shadow d-flex flex-column p-3"
            style={{
              height: "35%",
              width: "100%",
            }}
          >
            {/* Header Card */}
            <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
              <h6
                className="m-0 fw-bold text-dark text-uppercase tracking-wider"
                style={{ fontSize: "0.85rem" }}
              >
                <i className="bi bi-info-circle me-2 text-primary"></i>{" "}
                Informasi Atribut Objek
              </h6>
              {selectedFeature && (
                <button
                  className="btn btn-sm btn-outline-secondary py-0 px-2"
                  style={{ fontSize: "0.75rem" }}
                  onClick={() => setSelectedFeature(null)}
                >
                  Reset Pilihan
                </button>
              )}
            </div>

            {/* Konten Tabel Atribut */}
            <div className="flex-grow-1" style={{ overflowY: "auto" }}>
              {selectedFeature ? (
                <div className="table-responsive">
                  <table
                    className="table table-sm table-striped table-hover align-middle border m-0"
                    style={{ fontSize: "0.85rem" }}
                  >
                    <thead className="table-dark">
                      <tr>
                        <th style={{ width: "30%" }}>Atribut</th>
                        <th>Nilai (Value)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(selectedFeature).map(([key, value]) => (
                        <tr key={key}>
                          <td className="text-secondary fw-semibold bg-light">
                            {key}
                          </td>
                          <td className="text-dark fw-bold">{value ?? "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-muted rounded-3 bg-light p-3 border border-dashed">
                  <i
                    className="bi bi-cursor-fill text-secondary opacity-50 mb-1"
                    style={{ fontSize: "1.5rem" }}
                  ></i>
                  <span className="fw-bold text-dark small">
                    Tidak ada objek terpilih
                  </span>
                  <p
                    className="text-center m-0 small opacity-75"
                    style={{ maxWidth: "400px" }}
                  >
                    Klik area atau fitur spasial pada peta di atas untuk melihat
                    detail tabel atributnya di sini.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WebGIS;
