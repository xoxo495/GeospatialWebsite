import {
  MapContainer,
  TileLayer,
  GeoJSON,
  useMap,
  ScaleControl,
  Marker,
  Popup,
  useMapEvents,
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
    const LatLngGrid = L.GridLayer.extend({
      createTile: function (coords) {
        const tile = document.createElement("div");
        tile.style.outline = "1px dashed rgba(0, 0, 0, 0.15)";
        tile.style.display = "flex";
        tile.style.alignItems = "flex-end";
        tile.style.justifyContent = "flex-start";
        tile.style.padding = "4px";
        tile.style.color = "rgba(0, 0, 0, 0.4)";
        tile.style.fontSize = "10px";
        tile.style.fontFamily = "monospace";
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
      zIndex: 500,
    });
    gridLayer.addTo(map);
    return () => {
      map.removeLayer(gridLayer);
    };
  }, [map]);

  return null;
}
function FitToLayer({ layers, activeLayers }) {
  const map = useMap();

  useEffect(() => {
    if (!map || activeLayers.length === 0) return;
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
        padding: [80, 80],
        maxZoom: 17,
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

// 🔹 Sub-komponen untuk menangani Marker Cuaca & Event Zoom
function WeatherMarkers({ weatherList, onSelectCity }) {
  const [currentZoom, setCurrentZoom] = useState(6);

  const map = useMapEvents({
    zoomend() {
      setCurrentZoom(map.getZoom());
    },
  });

  // Tampilkan marker saat unzoom (zoom <= 13)
  const MAX_ZOOM_THRESHOLD = 13;

  if (currentZoom > MAX_ZOOM_THRESHOLD) {
    return null;
  }

  return (
    <>
      {weatherList.map((cityData, index) => {
        let lat = cityData.lat;
        let lon = cityData.lon;

        // Fallback koordinat jika backend tidak mengirim lat/lon
        if (!lat || !lon) {
          const fallback = CITY_COORDINATES[cityData.city_name];
          if (fallback) {
            lat = fallback[0];
            lon = fallback[1];
          }
        }

        if (!lat || !lon) return null;

        return (
          <Marker
            key={cityData.id || index}
            position={[lat, lon]}
            icon={createWeatherIcon(cityData.weather_icon)}
            eventHandlers={{
              click: () => {
                // Klik marker LANGSUNG kirim data kota ke Widget Besar di bawah
                onSelectCity(cityData);
              },
            }}
          /> // <-- Popup DIHAPUS TOTAL dari sini
        );
      })}
    </>
  );
}

// Helper untuk membuat Leaflet DivIcon kustom berisi ikon cuaca OpenWeather
const createWeatherIcon = (iconCode) => {
  return L.divIcon({
    className: "custom-weather-marker",
    html: `
      <style>
        @keyframes weatherPulse {
          0% { box-shadow: 0 0 0 0 rgba(241, 96, 34, 0.8); }
          70% { box-shadow: 0 0 0 10px rgba(241, 96, 34, 0); }
          100% { box-shadow: 0 0 0 0 rgba(241, 96, 34, 0); }
        }
        @keyframes weatherFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        .animated-weather-marker {
          animation: weatherFloat 3s ease-in-out infinite, weatherPulse 2s infinite;
          transition: all 0.3s ease;
        }
        .animated-weather-marker:hover {
          transform: scale(1.2) !important;
          cursor: pointer;
        }
      </style>

      <div class="animated-weather-marker" style="
        background: rgba(24, 28, 36, 0.90); /* 🟢 GELAP MODERN */
        border-radius: 50%;
        padding: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border: 2px solid #F16022;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
        backdrop-filter: blur(6px);
      ">
        <img 
          src="https://openweathermap.org/img/wn/${iconCode}.png" 
          style="width: 32px; height: 32px; filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.5));" 
          alt="Weather Icon"
        />
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
};
const CITY_COORDINATES = {
  Jakarta: [-6.2088, 106.8456],
  Luwu: [-2.54, 120.32],
  Makassar: [-5.1477, 119.4327],
  Palopo: [-2.9944, 120.1956],
  Belopa: [-3.2381, 120.3381],
  Cimpu: [-3.28, 120.35],
  Bajo: [-3.3512, 120.3168],
  Latimojong: [-3.3421, 120.0614],
  Suli: [-3.515, 120.3704],
};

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
  const [weatherData, setWeatherData] = useState([]);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [weatherList, setWeatherList] = useState([]);
  const [selectedWeatherCity, setSelectedWeatherCity] = useState(null);

  // Fungsi menggeser urutan layer
  const moveLayer = (mapIndex, layerIndex, direction) => {
    setLayers((prevLayers) => {
      const newLayers = JSON.parse(JSON.stringify(prevLayers));
      const currentMap = newLayers[mapIndex];
      const targetIndex = direction === "up" ? layerIndex - 1 : layerIndex + 1;

      // Pastikan tidak out of bounds
      if (targetIndex < 0 || targetIndex >= currentMap.layers.length)
        return prevLayers;

      // Tukar posisi layer
      const temp = currentMap.layers[layerIndex];
      currentMap.layers[layerIndex] = currentMap.layers[targetIndex];
      currentMap.layers[targetIndex] = temp;

      return newLayers;
    });
  };

  // Fetch Data Cuaca
  useEffect(() => {
    const getDataWeather = async () => {
      setLoadingWeather(true);
      try {
        const res = await axios.post("http://127.0.0.1:8000/api/admin/weather");
        let fetchedWeather = res.data.weather || [];

        setWeatherList(fetchedWeather);

        // 🔹 Set default kota pertama jika ada
        if (fetchedWeather.length > 0) {
          setSelectedWeatherCity(fetchedWeather[0]);
        }
      } catch (error) {
        console.error("Error fetching weather data:", error);
      } finally {
        setLoadingWeather(false);
      }
    };

    getDataWeather();
  }, []);
  const getWeatherCondition = (id) => {
    if (id >= 200 && id <= 232) {
      return {
        label: "Badai Petir",
        video: "/Cuaca/Badai_petir.mp4",
        icon: "bi-cloud-lightning-rain-fill",
      };
    } else if (id >= 300 && id <= 321) {
      return {
        label: "Gerimis",
        video: "/Cuaca/Gerimis.mp4",
        icon: "bi-cloud-drizzle-fill",
      };
    } else if (id >= 500 && id <= 531) {
      return {
        label: "Hujan",
        video: "/Cuaca/Hujan.mp4",
        icon: "bi-cloud-rain-fill",
      };
    } else if (id >= 701 && id <= 781) {
      return {
        label: "Kabut",
        video: "/Cuaca/Kabut.mp4",
        icon: "bi-cloud-haze2-fill",
      };
    } else if (id === 800) {
      return {
        label: "Cerah",
        video: "/Cuaca/Cerah.mp4",
        icon: "bi-sun-fill",
      };
    } else if (id === 801 || id === 802) {
      return {
        label: "Berawan",
        video: "/Cuaca/Berawan.mp4",
        icon: "bi-cloud-sun-fill",
      };
    } else if (id === 803 || id === 804) {
      return {
        label: "Mendung",
        video: "/Cuaca/Mendung.mp4",
        icon: "bi-clouds-fill",
      };
    } else {
      return {
        label: "Tidak Diketahui",
        video: "/videos/clear.mp4",
        icon: "bi-question-circle-fill",
      };
    }
  };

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
        className="navbar navbar-expand-lg fixed-top shadow-sm px-3 px-md-4"
        style={{
          height: "56px",
          backgroundColor: "#115258", // 🟢 Deep Teal Background
          borderBottom: "1px solid #6C757D", // 🩶 Border Grey
          zIndex: 1005,
        }}
      >
        <div className="container-fluid p-0 d-flex align-items-center justify-content-between">
          {/* KIRI: Brand & Sidebar Toggle (Mobile) */}
          <div className="d-flex align-items-center gap-2">
            {/* Button Toggle Sidebar untuk layar mobile/tablet */}
            <button
              className="btn btn-link p-0 border-0 me-2 d-md-none"
              type="button"
              onClick={toggleSidebar}
              style={{ fontSize: "1.25rem", color: "#DD5E2D" }} // 🟠 Aksen Terracotta
              aria-label="Toggle navigation"
            >
              <i className="bi bi-list"></i>
            </button>

            {/* Logo / Title App */}
            <a
              className="navbar-brand d-flex align-items-center gap-2 m-0"
              href="#"
            >
              <i
                className="bi bi-geo-alt-fill"
                style={{ color: "#DD5E2D", fontSize: "1.2rem" }} // 🟠 Icon Terracotta
              ></i>
              <span
                className="fw-bold text-light tracking-wide"
                style={{ fontSize: "1rem" }}
              >
                GIS <span style={{ color: "#DD5E2D" }}>PORTAL</span>{" "}
                {/* 🟠 Text Terracotta */}
              </span>
            </a>
          </div>

          {/* TENGAH/KANAN: Menu / Status / User Profile */}
          <div className="d-flex align-items-center gap-3">
            {/* Indicator Status Active Layers (Opsional) */}
            <div
              className="d-none d-sm-flex align-items-center gap-2 px-2 py-1 rounded"
              style={{
                backgroundColor: "rgba(0, 0, 0, 0.2)", // Transparan gelap
                border: "1px solid #6C757D", // 🩶 Border Grey
                fontSize: "0.75rem",
              }}
            >
              <span
                className="rounded-circle"
                style={{
                  width: "8px",
                  height: "8px",
                  backgroundColor: "#DD5E2D", // 🟠 Indicator Terracotta
                }}
              ></span>
              <span className="text-light">
                {activeLayers.length} Layer Aktif
              </span>
            </div>

            {/* User / Quick Action Icon */}
            <button
              className="btn btn-outline-light btn-sm d-flex align-items-center gap-1 border-0"
              style={{ color: "#ffffff", backgroundColor: "transparent" }}
            >
              <i className="bi bi-person-circle fs-5"></i>
            </button>
          </div>
        </div>
      </nav>

      {/* KONTEN */}
      <div className="row g-0" style={{ height: "100vh", paddingTop: "56px" }}>
        {/* SIDEBAR */}
        <div
          className={`col-12 col-md-3 col-lg-2 p-4 border-end shadow ${
            isSidebarOpen ? "d-block" : "d-none"
          } d-md-block`}
          id="sidebar"
          style={{
            overflowY: "auto",
            height: "calc(100vh - 56px)",
            position: "fixed",
            top: "56px",
            left: 0,
            zIndex: 1000,
            width: window.innerWidth < 768 ? "100%" : "",
            backgroundColor: "#115258", // 🟢 Deep Teal Background
            borderColor: "rgba(108, 117, 125, 0.4) !important", // Border Grey Transparan
          }}
        >
          <div className="d-flex justify-content-end d-md-none mb-3">
            <button
              className="btn-close btn-close-white"
              onClick={toggleSidebar}
              aria-label="Close"
            ></button>
          </div>

          {/* 📋 SEKSI LAYER MANAGEMENT */}
          <div className="mb-4">
            {/* Header Seksi */}
            <div
              className="d-flex justify-content-between align-items-center mb-3"
              data-bs-toggle="collapse"
              data-bs-target="#collapseLayerCard"
              style={{ cursor: "pointer" }}
            >
              <span
                className="text-light fw-bold text-uppercase tracking-wider"
                style={{ fontSize: "0.85rem", letterSpacing: "0.5px" }}
              >
                <i
                  className="bi bi-layers-half me-2"
                  style={{ color: "#DD5E2D" }}
                ></i>{" "}
                Tampilkan Layer
              </span>
              <i
                className="bi bi-chevron-down small"
                style={{ color: "#6C757D" }}
              ></i>
            </div>

            {/* Isi List Layer */}
            <div className="collapse show" id="collapseLayerCard">
              {layers.map((mapItem, mapIndex) => {
                const childLayerNames = mapItem.layers.map((l) => l.nama_layer);
                const isAllGroupLayersActive = childLayerNames.every((name) =>
                  activeLayers.includes(name),
                );

                const toggleGroupMap = () => {
                  if (isAllGroupLayersActive) {
                    setActiveLayers((prev) =>
                      prev.filter((name) => !childLayerNames.includes(name)),
                    );
                  } else {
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
                    {/* 🗺️ Checkbox Induk */}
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
                          accentColor: "#DD5E2D", // 🟠 Aksen Terracotta
                        }}
                      />
                      <label
                        className="form-check-label ms-2 fw-bold text-uppercase user-select-none"
                        htmlFor={`group-map-${mapIndex}`}
                        style={{
                          cursor: "pointer",
                          fontSize: "0.75rem",
                          letterSpacing: "0.5px",
                          color: "#DD5E2D", // 🟠 Judul Induk Terracotta
                        }}
                      >
                        {mapItem.nama_peta}
                      </label>
                    </div>

                    {/* Daftar Checkbox Layer Anak */}
                    <div className="d-flex flex-column gap-2 ps-3">
                      {mapItem.layers.map((layer, layerIndex) => (
                        <div
                          className="d-flex align-items-center justify-content-between text-light pe-2"
                          key={layerIndex}
                        >
                          <div className="form-check d-flex align-items-center ps-0 m-0 overflow-hidden">
                            <input
                              className="form-check-input m-0 flex-shrink-0"
                              type="checkbox"
                              id={`layer-${mapIndex}-${layerIndex}`}
                              checked={activeLayers.includes(layer.nama_layer)}
                              onChange={() => toggleLayer(layer.nama_layer)}
                              style={{
                                width: "1.1rem",
                                height: "1.1rem",
                                cursor: "pointer",
                                accentColor: "#DD5E2D", // 🟠 Aksen Terracotta
                              }}
                            />
                            <label
                              className="form-check-label ms-2 text-light user-select-none text-truncate"
                              htmlFor={`layer-${mapIndex}-${layerIndex}`}
                              style={{
                                cursor: "pointer",
                                fontSize: "0.85rem",
                              }}
                            >
                              {layer.nama_layer}
                            </label>
                          </div>

                          {/* 🔹 Tombol Geser Layer (Up / Down) */}
                          <div className="btn-group btn-group-sm flex-shrink-0 ms-2">
                            <button
                              type="button"
                              className="btn btn-sm p-0 px-1 text-light border-0"
                              onClick={() =>
                                moveLayer(mapIndex, layerIndex, "up")
                              }
                              disabled={layerIndex === 0}
                              style={{
                                opacity: layerIndex === 0 ? 0.3 : 1,
                                color: layerIndex === 0 ? "#6C757D" : "#ffffff",
                              }}
                            >
                              ▲
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm p-0 px-1 text-light border-0"
                              onClick={() =>
                                moveLayer(mapIndex, layerIndex, "down")
                              }
                              disabled={
                                layerIndex === mapItem.layers.length - 1
                              }
                              style={{
                                opacity:
                                  layerIndex === mapItem.layers.length - 1
                                    ? 0.3
                                    : 1,
                                color:
                                  layerIndex === mapItem.layers.length - 1
                                    ? "#6C757D"
                                    : "#ffffff",
                              }}
                            >
                              ▼
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Deskripsi Peta */}
                    {mapItem.deskrip_peta && (
                      <div
                        className="mt-2 p-2 rounded text-light"
                        style={{
                          fontSize: "0.8rem",
                          backgroundColor: "rgba(0, 0, 0, 0.2)", // Transparan di atas Teal
                          border: "1px solid #6C757D", // Border Grey
                        }}
                      >
                        <div
                          className="fw-bold mb-1"
                          style={{ color: "#DD5E2D" }}
                        >
                          <i className="bi bi-file-text me-1"></i> Deskripsi:
                        </div>
                        <p
                          className="m-0 text-white-50"
                          style={{ textAlign: "justify", lineHeight: "1.3" }}
                        >
                          {mapItem.deskrip_peta}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}

              <hr style={{ borderColor: "#6C757D" }} className="my-4" />

              {/* 🗺️ SEKSI BASEMAP SELECTION */}
              <div className="ps-1">
                <div
                  className="text-light fw-bold text-uppercase mb-3"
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
                        accentColor: "#DD5E2D", // 🟠 Aksen Terracotta
                      }}
                    />
                    <label
                      className="form-check-label ms-2 text-light user-select-none"
                      htmlFor="normalMap"
                      style={{ cursor: "pointer", fontSize: "0.85rem" }}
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
                        accentColor: "#DD5E2D", // 🟠 Aksen Terracotta
                      }}
                    />
                    <label
                      className="form-check-label ms-2 text-light user-select-none"
                      htmlFor="satelliteMap"
                      style={{ cursor: "pointer", fontSize: "0.85rem" }}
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
                        accentColor: "#DD5E2D", // 🟠 Aksen Terracotta
                      }}
                    />
                    <label
                      className="form-check-label ms-2 text-light user-select-none"
                      htmlFor="noneMap"
                      style={{ cursor: "pointer", fontSize: "0.85rem" }}
                    >
                      Tanpa Peta Dasar
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <hr style={{ borderColor: "#6C757D" }} className="my-4" />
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
              {/* Di dalam <MapContainer> */}
              {/* Di dalam <MapContainer> */}
              <WeatherMarkers
                weatherList={weatherList}
                onSelectCity={(cityData) => setSelectedWeatherCity(cityData)}
              />

              {layers.flatMap((mapItem) =>
                mapItem.layers
                  .filter((l) => activeLayers.includes(l.nama_layer))
                  .reverse()
                  .slice()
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
                className="card shadow-lg border position-absolute"
                style={{
                  top: "76px", // Tetap di bawah topbar navbar
                  right: "20px",
                  zIndex: 1000,
                  maxWidth: "360px",
                  width: "90%",
                  borderRadius: "12px",
                  overflow: "hidden",
                  backgroundColor: "rgba(17, 82, 88, 0.95)", // 🟢 Deep Teal dengan transparansi
                  backdropFilter: "blur(8px)",
                  borderColor: "#6C757D", // 🩶 Border Grey
                }}
              >
                {/* Header Pop-up */}
                <div
                  className="card-header d-flex justify-content-between align-items-center py-2 px-3"
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.2)", // Sedikit lebih gelap dari body card
                    borderBottom: "1px solid #6C757D", // 🩶 Border Grey
                  }}
                >
                  <h6 className="m-0 fw-bold small text-truncate text-light">
                    <i
                      className="bi bi-newspaper me-2"
                      style={{ color: "#DD5E2D" }} // 🟠 Icon Terracotta
                    ></i>
                    Berita Terkini —{" "}
                    <span style={{ color: "#DD5E2D" }}>
                      {selectedLocationName}
                    </span>{" "}
                    {/* 🟠 Text Terracotta */}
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
                <div
                  className="card-body p-2"
                  style={{
                    maxHeight: "360px",
                    overflowY: "auto",
                  }}
                >
                  {(() => {
                    const filteredBerita = beritaList.filter(
                      (item) =>
                        Number(item.location_id) === Number(selectedLocationId),
                    );

                    if (filteredBerita.length === 0) {
                      return (
                        <p
                          className="text-light-50 small text-center my-3"
                          style={{ color: "rgba(255, 255, 255, 0.7)" }}
                        >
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
                          className="card mb-2 border-0 shadow-sm overflow-hidden"
                          style={{
                            cursor: "pointer",
                            backgroundColor: "rgba(0, 0, 0, 0.25)", // Card item lebih gelap
                            border: "1px solid rgba(108, 117, 125, 0.3)", // Subtle Grey Border
                          }}
                          onClick={() =>
                            navigate(`/berita/selengkapnya/${berita.uuid}`)
                          }
                        >
                          {/* d-flex untuk membuat gambar di kiri & teks di kanan */}
                          <div className="d-flex align-items-center">
                            {/* Gambar di sebelah kiri */}
                            {berita.image_berita && (
                              <img
                                src={`http://127.0.0.1:8000/Berita/${berita.image_berita}`}
                                alt={judul}
                                style={{
                                  width: "85px",
                                  height: "70px",
                                  objectFit: "cover",
                                  flexShrink: 0,
                                }}
                              />
                            )}

                            {/* Teks di sebelah kanan */}
                            <div className="card-body p-2 min-w-0">
                              <h6
                                className="fw-bold mb-1 text-truncate text-light"
                                style={{ fontSize: "13px" }}
                                title={judul}
                              >
                                {judul}
                              </h6>

                              <p
                                className="mb-0 text-truncate"
                                style={{
                                  fontSize: "11px",
                                  color: "rgba(255, 255, 255, 0.65)",
                                }} // Teks sekunder terang/soft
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
            className="border-top shadow-lg p-3"
            style={{
              height: "35%",
              width: "100%",
              overflow: "hidden",
              backgroundColor: "rgba(17, 82, 88, 0.95)", // 🟢 Deep Teal
              borderColor: "#6C757D", // 🩶 Slate Grey Border
            }}
          >
            <div className="row g-3 h-100">
              {/* CARD 1: INFORMASI ATRIBUT OBJEK (KIRI - 7 COLUMNS) */}
              <div className="col-md-7 h-100">
                <div
                  className="card h-100 border shadow-sm d-flex flex-column p-3"
                  style={{
                    backgroundColor: "rgba(0, 0, 0, 0.25)", // Darker Deep Teal Overlay
                    borderColor: "#6C757D", // 🩶 Slate Grey Border
                  }}
                >
                  {/* Header Card Atribut */}
                  <div
                    className="d-flex justify-content-between align-items-center mb-2 pb-2"
                    style={{ borderBottom: "1px solid #6C757D" }}
                  >
                    <h6
                      className="m-0 fw-bold text-light text-uppercase tracking-wider d-flex align-items-center"
                      style={{ fontSize: "0.85rem" }}
                    >
                      <i
                        className="bi bi-info-circle me-2 fs-6"
                        style={{ color: "#DD5E2D" }} // 🟠 Terracotta Accent
                      ></i>
                      Informasi Atribut Objek
                    </h6>
                    {selectedFeature && (
                      <button
                        className="btn btn-sm py-0 px-2"
                        style={{
                          fontSize: "0.75rem",
                          color: "#DD5E2D",
                          borderColor: "#DD5E2D",
                          backgroundColor: "transparent",
                        }}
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
                          className="table table-sm table-dark table-hover align-middle m-0"
                          style={{
                            fontSize: "0.85rem",
                            backgroundColor: "rgba(0, 0, 0, 0.2)",
                          }}
                        >
                          <thead>
                            <tr
                              style={{ backgroundColor: "rgba(0, 0, 0, 0.4)" }}
                            >
                              <th
                                style={{
                                  width: "35%",
                                  color: "rgba(255, 255, 255, 0.7)",
                                }}
                              >
                                Atribut
                              </th>
                              <th style={{ color: "rgba(255, 255, 255, 0.7)" }}>
                                Nilai (Value)
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(selectedFeature).map(
                              ([key, value]) => (
                                <tr
                                  key={key}
                                  style={{
                                    borderColor: "rgba(108, 117, 125, 0.4)",
                                  }}
                                >
                                  <td
                                    className="fw-semibold"
                                    style={{
                                      color: "#E2E8F0",
                                      backgroundColor: "rgba(0, 0, 0, 0.2)",
                                    }}
                                  >
                                    {key}
                                  </td>
                                  <td className="fw-bold text-light">
                                    {value ?? "-"}
                                  </td>
                                </tr>
                              ),
                            )}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div
                        className="h-100 d-flex flex-column align-items-center justify-content-center rounded-3 p-3 border border-dashed"
                        style={{
                          backgroundColor: "rgba(0, 0, 0, 0.2)",
                          borderColor: "#6C757D",
                          color: "rgba(255, 255, 255, 0.6)",
                        }}
                      >
                        <i
                          className="bi bi-cursor-fill mb-1 opacity-75"
                          style={{ fontSize: "1.5rem", color: "#DD5E2D" }} // 🟠 Terracotta Accent
                        ></i>
                        <span className="fw-bold text-light small">
                          Tidak ada objek terpilih
                        </span>
                        <p
                          className="text-center m-0 small"
                          style={{
                            maxWidth: "350px",
                            color: "rgba(255, 255, 255, 0.65)",
                          }}
                        >
                          Klik area atau fitur spasial pada peta untuk melihat
                          detail atribut.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* CARD 2: WEATHER WIDGET (KANAN - 5 COLUMNS) */}
              <div className="col-md-5 h-100">
                {loadingWeather ? (
                  <div
                    className="p-3 text-center border rounded-3 h-100 d-flex align-items-center justify-content-center"
                    style={{
                      backgroundColor: "rgba(0, 0, 0, 0.25)",
                      borderColor: "#6C757D",
                      color: "rgba(255, 255, 255, 0.7)",
                    }}
                  >
                    <small>Memuat data cuaca...</small>
                  </div>
                ) : weatherList && weatherList.length > 0 ? (
                  (() => {
                    const weather =
                      selectedWeatherCity ||
                      weatherList.find(
                        (w) => w.city_name?.toLowerCase() === "latimojong",
                      ) ||
                      weatherList[0];
                    const condition = getWeatherCondition(weather.weather_id);

                    return (
                      <div className="card h-100 border-0 shadow-sm d-flex flex-column p-3 text-white position-relative overflow-hidden rounded-3">
                        {/* Background Video */}
                        <video
                          key={condition.video}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="position-absolute top-0 start-0 w-100 h-100"
                          style={{ objectFit: "cover", zIndex: 0 }}
                        >
                          <source src={condition.video} type="video/mp4" />
                        </video>

                        {/* Overlay Deep Teal / Dark Gradient */}
                        <div
                          className="position-absolute top-0 start-0 w-100 h-100"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(17, 82, 88, 0.5) 0%, rgba(10, 45, 50, 0.88) 100%)",
                            zIndex: 1,
                          }}
                        ></div>

                        {/* Konten Widget */}
                        <div
                          className="position-relative d-flex flex-column justify-content-between h-100"
                          style={{ zIndex: 2 }}
                        >
                          {/* Header Kota & Kategori */}
                          <div
                            className="d-flex justify-content-between align-items-center pb-1"
                            style={{ borderBottom: "1px solid #6C757D" }}
                          >
                            <h6
                              className="m-0 fw-bold text-uppercase tracking-wider d-flex align-items-center"
                              style={{ fontSize: "0.85rem" }}
                            >
                              <i
                                className="bi bi-geo-alt-fill me-1"
                                style={{ color: "#DD5E2D" }} // 🟠 Terracotta Icon
                              ></i>{" "}
                              {weather.city_name}
                            </h6>
                            <span
                              className="badge rounded-pill"
                              style={{
                                fontSize: "0.65rem",
                                backgroundColor: "#DD5E2D", // 🟠 Terracotta Badge
                                color: "#FFF",
                              }}
                            >
                              <i className={`bi ${condition.icon} me-1`}></i>{" "}
                              {condition.label}
                            </span>
                          </div>

                          {/* Informasi Suhu & Icon */}
                          <div className="d-flex align-items-center justify-content-between py-1">
                            <div className="d-flex align-items-center gap-2">
                              <img
                                src={`https://openweathermap.org/img/wn/${weather.weather_icon}@2x.png`}
                                alt={condition.label}
                                style={{
                                  width: "50px",
                                  height: "50px",
                                  filter:
                                    "drop-shadow(0px 2px 4px rgba(0,0,0,0.5))",
                                }}
                              />
                              <div>
                                <h3 className="fw-bold m-0 text-white">
                                  {Number(weather.temp).toFixed(1)}
                                  <span className="fs-5 text-white-50">°C</span>
                                </h3>
                                <span
                                  className="text-white-50 small"
                                  style={{ fontSize: "0.75rem" }}
                                >
                                  {condition.label}
                                </span>
                              </div>
                            </div>

                            <div className="text-end">
                              <small
                                className="text-white-50 d-block"
                                style={{ fontSize: "0.65rem" }}
                              >
                                Pembaruan Terakhir
                              </small>
                              <span
                                className="fw-semibold"
                                style={{ fontSize: "0.75rem" }}
                              >
                                {weather.updated_at}
                              </span>
                            </div>
                          </div>

                          {/* Detail Statistik Cuaca */}
                          <div
                            className="row g-2 pt-1"
                            style={{ borderTop: "1px solid #6C757D" }}
                          >
                            <div className="col-4">
                              <div
                                className="p-1 rounded-2 text-center"
                                style={{
                                  backgroundColor: "rgba(0, 0, 0, 0.3)",
                                  backdropFilter: "blur(4px)",
                                  border: "1px solid rgba(108, 117, 125, 0.5)",
                                }}
                              >
                                <i className="bi bi-droplet-fill text-info d-block mb-1"></i>
                                <small
                                  className="text-white-50 d-block"
                                  style={{ fontSize: "0.65rem" }}
                                >
                                  Lembap
                                </small>
                                <span
                                  className="fw-bold text-white"
                                  style={{ fontSize: "0.75rem" }}
                                >
                                  {weather.humidity}%
                                </span>
                              </div>
                            </div>

                            <div className="col-4">
                              <div
                                className="p-1 rounded-2 text-center"
                                style={{
                                  backgroundColor: "rgba(0, 0, 0, 0.3)",
                                  backdropFilter: "blur(4px)",
                                  border: "1px solid rgba(108, 117, 125, 0.5)",
                                }}
                              >
                                <i className="bi bi-wind text-warning d-block mb-1"></i>
                                <small
                                  className="text-white-50 d-block"
                                  style={{ fontSize: "0.65rem" }}
                                >
                                  Angin
                                </small>
                                <span
                                  className="fw-bold text-white"
                                  style={{ fontSize: "0.75rem" }}
                                >
                                  {weather.wind_speed} m/s
                                </span>
                              </div>
                            </div>

                            <div className="col-4">
                              <div
                                className="p-1 rounded-2 text-center"
                                style={{
                                  backgroundColor: "rgba(0, 0, 0, 0.3)",
                                  backdropFilter: "blur(4px)",
                                  border: "1px solid rgba(108, 117, 125, 0.5)",
                                }}
                              >
                                <i className="bi bi-clouds-fill text-light d-block mb-1"></i>
                                <small
                                  className="text-white-50 d-block"
                                  style={{ fontSize: "0.65rem" }}
                                >
                                  Awan
                                </small>
                                <span
                                  className="fw-bold text-white"
                                  style={{ fontSize: "0.75rem" }}
                                >
                                  {weather.cloudiness}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div
                    className="p-3 text-center border rounded-3 h-100 d-flex align-items-center justify-content-center"
                    style={{
                      backgroundColor: "rgba(0, 0, 0, 0.25)",
                      borderColor: "#6C757D",
                      color: "rgba(255, 255, 255, 0.7)",
                    }}
                  >
                    <small>Data cuaca tidak tersedia.</small>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WebGIS;
