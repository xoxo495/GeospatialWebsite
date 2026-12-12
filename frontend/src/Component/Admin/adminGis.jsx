import { MapContainer, TileLayer, GeoJSON, useMap } from "react-leaflet";
import { useEffect, useState } from "react";
import axios from "axios";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import NavSide from "./navSide";
import Swal from "sweetalert2";
import { data } from "jquery";

function FitToActiveLayers({ layers }) {
  const map = useMap();

  useEffect(() => {
    if (!layers || layers.length === 0) return;

    try {
      const group = L.featureGroup();

      layers.forEach((geojsonSource) => {
        // Cek tipe data sebelum di-parse agar tidak memicu error jika sudah berupa objek
        const data =
          typeof geojsonSource === "string"
            ? JSON.parse(geojsonSource)
            : geojsonSource;

        const layer = L.geoJSON(data);
        group.addLayer(layer);
      });

      const bounds = group.getBounds();
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [10, 10], maxZoom: 14 });
      }
    } catch (err) {
      console.error("Gagal fitBounds:", err);
    }
  }, [layers, map]);

  return null;
}

function AdminGis() {
  const token = localStorage.getItem("token");
  const [DataGisList, setDataGis] = useState([]);
  const [activeLayers, setActiveLayers] = useState({});
  const [locations, setLocations] = useState([]);
  const [isCreatingLocation, setIsCreatingLocation] = useState(false);
  const [newLocationName, setNewLocationName] = useState("");
  // 🔹 State form
  // 🔹 State form peta baru
  const [newMap, setNewMap] = useState({
    nama_peta: "",
    deskrip_peta: "",
    location_id: "",
    location_name: "",
  });

  const [newLayer, setNewLayer] = useState({
    map_id: "",
    nama_layer: "",
    geojson: "",
  });

  const handleAddLocationQuickly = async () => {
    if (!newLocationName.trim()) {
      Swal.fire("Peringatan", "Nama lokasi tidak boleh kosong", "warning");
      return;
    }

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/admin/location",
        { name: newLocationName },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      // Ambil data lokasi baru yang direturn dari backend
      const createdLocation = res.data.data || res.data.location || res.data;

      Swal.fire("Berhasil", "Lokasi baru berhasil ditambahkan!", "success");

      // 1. Update daftar lokasi di state
      setLocations([...locations, createdLocation]);

      // 2. Otomatis pilih lokasi baru ini di form newMap
      setNewMap({
        ...newMap,
        location_id: createdLocation.id,
        location_name: createdLocation.name,
      });

      // 3. Reset mode create lokasi
      setNewLocationName("");
      setIsCreatingLocation(false);
    } catch (error) {
      console.error(error);
      Swal.fire("Gagal", "Tidak dapat menambahkan lokasi baru", "error");
    }
  };

  const getLocations = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/location", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLocations(res.data.location || res.data.data || []);
    } catch (error) {
      console.error("Gagal mengambil data lokasi:", error);
    }
  };

  // 2. panggil getLocations() dan getDataGis() di dalam useEffect
  useEffect(() => {
    getLocations();
    getDataGis();
  }, []);

  // Handler saat value dropdown berubah
  const handleLocationChange = (e) => {
    const selectedValue = e.target.value;

    if (selectedValue === "NEW_LOCATION") {
      // Switch tampilan dari Dropdown ke Input
      setIsCreatingLocation(true);
      setNewLocationName("");
      setNewMap({ ...newMap, location_id: "", location_name: "" });
    } else {
      setIsCreatingLocation(false);

      if (!selectedValue) {
        setNewMap({ ...newMap, location_id: "", location_name: "" });
        return;
      }

      const selectedLoc = locations.find(
        (loc) => loc.id === parseInt(selectedValue),
      );
      setNewMap({
        ...newMap,
        location_id: selectedValue,
        location_name: selectedLoc ? selectedLoc.name : "",
      });
    }
  };

  // 🔹 Ambil semua data peta
  const getDataGis = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/mapGis", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // 🔹 Ambil data dari res.data.gis
      const maps = res.data.gis || res.data.maps || res.data.data || [];

      setDataGis(maps);

      // Otomatis aktifkan layer pertama dari setiap peta agar langsung muncul preview-nya
      const initialActive = {};
      maps.forEach((map) => {
        if (map.layers && map.layers.length > 0) {
          initialActive[map.id] = [map.layers[0].id];
        }
      });
      setActiveLayers(initialActive);
    } catch (error) {
      console.error("Gagal memuat data peta:", error);
      Swal.fire("Error", "Gagal memuat data peta", "error");
    }
  };

  const handleToggleLayer = (mapId, layerId) => {
    setActiveLayers((prev) => {
      const current = prev[mapId] || [];
      if (current.includes(layerId)) {
        return { ...prev, [mapId]: current.filter((id) => id !== layerId) };
      } else {
        return { ...prev, [mapId]: [...current, layerId] };
      }
    });
  };

  // 🔹 Tambah Peta (API Laravel createGisMap)
  // 🔹 Tambah Peta (API Laravel createGisMap)
  const handleCreateMap = async (e) => {
    e.preventDefault();

    try {
      const payloadMap = {
        nama_peta: newMap.nama_peta,
        deskrip_peta: newMap.deskrip_peta,
        location_id: isCreatingLocation ? null : newMap.location_id || null,
        location_name: isCreatingLocation
          ? newLocationName.trim()
          : newMap.location_name || null,
      };

      await axios.post("http://127.0.0.1:8000/api/admin/mapGis", payloadMap, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Swal.fire("Berhasil", "Peta berhasil disimpan!", "success");

      // Reset state form
      setNewMap({
        nama_peta: "",
        deskrip_peta: "",
        location_id: "",
        location_name: "",
      });
      setNewLocationName("");
      setIsCreatingLocation(false);

      // Refresh data peta & dropdown lokasi terbaru
      getDataGis();
      getLocations();
    } catch (err) {
      console.error(err);
      Swal.fire("Gagal", "Tidak dapat menambahkan peta", "error");
    }
  };

  // 🔹 Tambah Layer ke peta
  const handleCreateLayer = async (e) => {
    e.preventDefault();
    if (!newLayer.map_id) {
      Swal.fire("Peringatan", "Pilih peta terlebih dahulu!", "warning");
      return;
    }
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/admin/gisLayer/${newLayer.map_id}`,
        {
          nama_layer: newLayer.nama_layer,
          geojson: newLayer.geojson,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      Swal.fire("Berhasil", "Layer berhasil ditambahkan ke peta!", "success");
      setNewLayer({ map_id: "", nama_layer: "", geojson: "" });
      getDataGis();
    } catch (err) {
      Swal.fire("Gagal", "Tidak dapat menambahkan layer", "error");
    }
  };

  const deleteGisData = async (uuid) => {
    const confirmResult = await Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Data anda akan dihapuspermanen",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
    });

    if (!confirmResult.isConfirmed) return;
    Swal.fire({
      title: "Menghapus data...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/mapGis/delete/${uuid}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await getDataGis(false);
      Swal.close();
      Swal.fire({
        icon: "success",
        title: "berhasil",
        text: "Data GIS anda telah berhasil dihapus",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal menghapus data",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  const handleDeleteLayer = async (layerUuid) => {
    const confirmResult = await Swal.fire({
      title: "Hapus Layer?",
      text: "Layer yang dipilih akan dihapus secara permanen dari peta ini.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus layer",
      cancelButtonText: "Batal",
    });

    if (!confirmResult.isConfirmed) return;

    Swal.fire({
      title: "Menghapus layer...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/gisLayer/delete/${layerUuid}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      await getDataGis();

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Layer berhasil dihapus",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal menghapus layer",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  const handleDeleteLocation = async () => {
    if (!newMap.location_id) return;

    const selectedLoc = locations.find(
      (loc) => loc.id === parseInt(newMap.location_id),
    );
    const locationName = selectedLoc ? selectedLoc.name : "lokasi ini";

    const confirmResult = await Swal.fire({
      title: "Hapus Lokasi?",
      text: `Apakah kamu yakin ingin menghapus "${locationName}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
    });

    if (!confirmResult.isConfirmed) return;

    try {
      // Memanggil endpoint delete location sesuai route kamu
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/location/delete/${newMap.location_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      Swal.fire({
        icon: "success",
        title: "Berhasil",
        text: "Lokasi berhasil dihapus",
        timer: 1500,
        showConfirmButton: false,
      });

      // Reset pilihan lokasi di state form
      setNewMap({
        ...newMap,
        location_id: "",
        location_name: "",
      });

      // Refresh daftar lokasi dari server
      getLocations();
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: error.response?.data?.message || "Tidak dapat menghapus lokasi",
      });
    }
  };
  <div className="mb-3">
    <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
      Pilih Lokasi
    </label>

    {!isCreatingLocation ? (
      /* TAMPILAN 1: Bawaan Dropdown + Tombol Hapus */
      <div className="input-group">
        <select
          className="form-select border-2"
          value={newMap.location_id}
          onChange={handleLocationChange}
        >
          <option value="">-- Pilih Lokasi (Opsional) --</option>
          {locations.map((loc) => (
            <option key={loc.id} value={loc.id}>
              {loc.name}
            </option>
          ))}
          <option value="NEW_LOCATION" className="fw-bold text-primary">
            + Tambah Lokasi Baru...
          </option>
        </select>

        {/* Tombol Hapus Lokasi (Hanya muncul jika lokasi sudah terpilih) */}
        {newMap.location_id && (
          <button
            type="button"
            className="btn btn-outline-danger"
            title="Hapus lokasi ini dari database"
            onClick={handleDeleteLocation}
          >
            <i className="bi bi-trash"></i>
          </button>
        )}
      </div>
    ) : (
      /* TAMPILAN 2: Berubah jadi Input saat + Tambah Lokasi Baru diklik */
      <div className="input-group">
        <input
          type="text"
          className="form-control border-2"
          placeholder="Ketik nama lokasi baru..."
          value={newLocationName}
          onChange={(e) => setNewLocationName(e.target.value)}
          autoFocus
          required
        />
        <button
          type="button"
          className="btn btn-outline-secondary"
          title="Batal & kembali ke dropdown"
          onClick={() => {
            setIsCreatingLocation(false);
            setNewLocationName("");
            setNewMap({
              ...newMap,
              location_id: "",
              location_name: "",
            });
          }}
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>
    )}
  </div>;

  useEffect(() => {
    getDataGis();
  }, []);

  return (
    <div className="d-flex flex-column flex-md-row">
      <div className="flex-grow-1 flex-md-grow-0">
        <NavSide />
      </div>

      <div className="container py-4">
        {/* 🔹 SECTION 1: FORM INPUT (TWO COLUMNS) */}
        <section className="mb-5">
          <div className="row g-4">
            {/* Form Tambah Peta Baru */}
            {/* Form Tambah Peta Baru */}
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-4">
                <div
                  className="card-header bg-dark text-white fw-semibold py-3 rounded-top-4"
                  style={{ backgroundColor: "#115258" }}
                >
                  <i className="bi bi-map-fill me-2"></i> Tambah Peta Baru
                </div>
                <div className="card-body p-4">
                  <form onSubmit={handleCreateMap}>
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                        Nama Peta
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg border-2"
                        value={newMap.nama_peta}
                        onChange={(e) =>
                          setNewMap({ ...newMap, nama_peta: e.target.value })
                        }
                        required
                        placeholder="Masukkan nama peta..."
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                        Deskripsi Peta
                      </label>
                      <textarea
                        className="form-control border-2"
                        rows="2"
                        value={newMap.deskrip_peta}
                        onChange={(e) =>
                          setNewMap({ ...newMap, deskrip_peta: e.target.value })
                        }
                        required
                        placeholder="Jelaskan cakupan wilayah atau tujuan peta..."
                      />
                    </div>

                    {/* Dropdown / Input Lokasi */}
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                        Pilih Lokasi
                      </label>

                      {!isCreatingLocation ? (
                        <div className="input-group">
                          <select
                            className="form-select border-2"
                            value={newMap.location_id}
                            onChange={handleLocationChange}
                          >
                            <option value="">
                              -- Pilih Lokasi (Opsional) --
                            </option>
                            {locations.map((loc) => (
                              <option key={loc.id} value={loc.id}>
                                {loc.name}
                              </option>
                            ))}
                            <option
                              value="NEW_LOCATION"
                              className="fw-bold text-primary"
                            >
                              + Tambah Lokasi Baru...
                            </option>
                          </select>

                          {newMap.location_id && (
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              title="Hapus lokasi ini dari database"
                              onClick={handleDeleteLocation}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="input-group">
                          <input
                            type="text"
                            className="form-control border-2"
                            placeholder="Ketik nama lokasi baru..."
                            value={newLocationName}
                            onChange={(e) => setNewLocationName(e.target.value)}
                            autoFocus
                            required
                          />
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            title="Batal & kembali ke dropdown"
                            onClick={() => {
                              setIsCreatingLocation(false);
                              setNewLocationName("");
                              setNewMap({
                                ...newMap,
                                location_id: "",
                                location_name: "",
                              });
                            }}
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      className="btn btn-lg w-100 text-white mt-2 fw-semibold shadow-sm"
                      style={{ backgroundColor: "#F16022" }}
                    >
                      <i className="bi bi-cloud-arrow-up-fill me-2"></i> Simpan
                      Peta Baru
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Form Tambah Layer Ke Peta */}
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-4">
                <div
                  className="card-header text-white fw-semibold py-3 rounded-top-4"
                  style={{ backgroundColor: "#F16022" }}
                >
                  <i className="bi bi-layer-forward me-2"></i> Tambah Layer ke
                  Peta Eksisting
                </div>
                <div className="card-body p-4">
                  <form onSubmit={handleCreateLayer}>
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                        Pilih Peta Utama
                      </label>
                      <select
                        className="form-select form-select-lg border-2"
                        value={newLayer.map_id}
                        onChange={(e) =>
                          setNewLayer({ ...newLayer, map_id: e.target.value })
                        }
                        required
                      >
                        <option value="">-- Pilih Target Peta --</option>
                        {DataGisList.map((map) => (
                          <option key={map.id} value={map.id}>
                            {map.nama_peta}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                        Nama Layer
                      </label>
                      <input
                        type="text"
                        className="form-control border-2"
                        value={newLayer.nama_layer}
                        onChange={(e) =>
                          setNewLayer({
                            ...newLayer,
                            nama_layer: e.target.value,
                          })
                        }
                        required
                        placeholder="Contoh: Batas Administrasi Blok B"
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                        Data GeoJSON
                      </label>
                      <textarea
                        className="form-control border-2"
                        rows="3"
                        value={newLayer.geojson}
                        onChange={(e) =>
                          setNewLayer({ ...newLayer, geojson: e.target.value })
                        }
                        required
                        placeholder="Pastikan format JSON koordinat valid..."
                        style={{ fontFamily: "monospace", fontSize: "0.85rem" }}
                      />
                    </div>
                    <button
                      style={{ backgroundColor: "#115258" }}
                      className="btn btn-lg text-white w-100 fw-semibold shadow-sm"
                    >
                      <i className="bi bi-plus-circle-fill me-2"></i> Injeksikan
                      Layer
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 🔹 SECTION 2: DATATABLE & PREVIEW */}
        <section>
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-header bg-white text-dark fw-bold py-3 border-0 d-flex align-items-center justify-content-between">
              <span className="fs-5 text-dark" style={{ color: "#115258" }}>
                <i className="bi bi-collection-fill me-2 text-success"></i>{" "}
                Daftar Peta WebGIS Terdaftar
              </span>
              <span className="badge bg-light text-secondary border px-3 py-2 rounded-pill">
                Total: {DataGisList.length} Peta
              </span>
            </div>
            <div className="card-body p-0 table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light text-secondary small text-uppercase tracking-wider">
                  <tr>
                    <th className="py-3 text-center" style={{ width: "60px" }}>
                      No
                    </th>
                    <th className="py-3" style={{ width: "220px" }}>
                      Nama Peta
                    </th>
                    <th className="py-3" style={{ width: "220px" }}>
                      Kontrol Layer
                    </th>
                    <th className="py-3 text-center">Spasial Preview (Live)</th>
                    <th className="py-3 text-center" style={{ width: "100px" }}>
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {DataGisList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-5 text-muted">
                        <i className="bi bi-folder-x display-6 d-block mb-2"></i>
                        Belum ada basis data spasial yang tersimpan.
                      </td>
                    </tr>
                  ) : (
                    DataGisList.map((item, index) => (
                      <tr key={item.id}>
                        <td className="text-center fw-bold text-secondary">
                          {index + 1}
                        </td>
                        <td>
                          <div className="fw-bold text-dark">
                            {item.nama_peta}
                          </div>
                          <div
                            className="small text-muted text-truncate"
                            style={{ maxWidth: "200px" }}
                          >
                            {item.deskrip_peta || "Tidak ada deskripsi"}
                          </div>
                        </td>
                        <td>
                          <div className="d-flex flex-column gap-2 bg-light p-2 rounded-3 border border-dashed">
                            {item.layers?.length > 0 ? (
                              item.layers.map((layer) => {
                                // Cek keaktifan layer berdasarkan ID atau UUID-nya (String / Integer)
                                const isLayerActive =
                                  activeLayers[item.id]?.some(
                                    (activeId) =>
                                      activeId?.toString() ===
                                        layer.id?.toString() ||
                                      activeId?.toString() ===
                                        layer.uuid?.toString(),
                                  ) || false;

                                return (
                                  <div
                                    key={layer.id}
                                    className="d-flex align-items-center justify-content-between p-2 rounded bg-white border"
                                  >
                                    {/* Sisi Kiri: Checkbox dan Nama Layer */}
                                    <div className="d-flex align-items-center flex-grow-1">
                                      <input
                                        type="checkbox"
                                        id={`layer-${layer.id}`}
                                        className="form-check-input me-2 border-2"
                                        style={{ cursor: "pointer" }}
                                        checked={isLayerActive}
                                        onChange={() =>
                                          handleToggleLayer(item.id, layer.id)
                                        }
                                      />
                                      <label
                                        htmlFor={`layer-${layer.id}`}
                                        className="form-check-label text-dark fw-medium small m-0"
                                        style={{ cursor: "pointer" }}
                                      >
                                        {layer.nama_layer}
                                      </label>
                                    </div>

                                    {/* Sisi Kanan: Tombol Hapus Layer (Diberikan space pasti) */}
                                  </div>
                                );
                              })
                            ) : (
                              <span className="text-muted small italic">
                                <i className="bi bi-info-circle me-1"></i>{" "}
                                Kosong
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <div
                            className="shadow-inner position-relative border"
                            style={{
                              height: "180px",
                              width: "100%",
                              borderRadius: "12px",
                              overflow: "hidden",
                            }}
                          >
                            <MapContainer
                              center={[-2.65, 120.45]}
                              zoom={8}
                              style={{ height: "100%", width: "100%" }}
                              zoomControl={false}
                            >
                              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                              {item.layers?.map((layer) => {
                                if (activeLayers[item.id]?.includes(layer.id)) {
                                  try {
                                    const geojsonData =
                                      typeof layer.geojson === "string"
                                        ? JSON.parse(layer.geojson)
                                        : layer.geojson;

                                    return (
                                      <GeoJSON
                                        key={layer.id}
                                        data={geojsonData}
                                        style={{
                                          color: "#F16022",
                                          weight: 2,
                                          fillOpacity: 0.4,
                                        }}
                                      />
                                    );
                                  } catch (err) {
                                    console.error(
                                      "Format GeoJSON salah pada layer:",
                                      layer.id,
                                      err,
                                    );
                                    return null;
                                  }
                                }
                                return null;
                              })}

                              <FitToActiveLayers
                                layers={
                                  item.layers
                                    ?.filter((l) =>
                                      activeLayers[item.id]?.includes(l.id),
                                    )
                                    .map((l) => l.geojson) || []
                                }
                              />
                            </MapContainer>
                          </div>
                        </td>
                        <td
                          className="text-center"
                          style={{ minWidth: "180px", padding: "12px" }}
                        >
                          <div className="d-flex flex-column h-100 justify-content-between align-items-center gap-3">
                            {/* 1. SECTION HAPUS LAYER: Menggunakan Flex Wrap agar otomatis turun ke bawah jika penuh */}
                            <div className="w-100">
                              <div
                                className="text-muted small fw-bold text-uppercase tracking-wider mb-2"
                                style={{ fontSize: "0.75rem" }}
                              >
                                Hapus Layer
                              </div>
                              {item.layers?.length > 0 ? (
                                <div className="d-flex flex-wrap gap-2 justify-content-center">
                                  {item.layers.map((layer) => (
                                    <button
                                      key={`del-layer-${layer.id}`}
                                      type="button"
                                      className="btn btn-sm btn-light text-danger border d-flex align-items-center gap-1 py-1 px-2 rounded-3 shadow-sm text-truncate"
                                      style={{ maxWidth: "140px" }}
                                      title={`Hapus Layer: ${layer.nama_layer}`}
                                      onClick={() =>
                                        handleDeleteLayer(layer.id)
                                      }
                                    >
                                      <i className="bi bi-trash3 small"></i>
                                      <span
                                        className="small text-truncate"
                                        style={{ fontSize: "0.8rem" }}
                                      >
                                        {layer.nama_layer}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <span
                                  className="text-muted small italic"
                                  style={{ fontSize: "0.8rem" }}
                                >
                                  Tidak ada layer
                                </span>
                              )}
                            </div>

                            {/* Pembatas Visual */}
                            <hr className="w-100 my-0 opacity-25" />

                            {/* 2. SECTION HAPUS PETA UTAMA */}
                            <div className="w-100 text-center">
                              <div
                                className="text-muted small fw-bold text-uppercase tracking-wider mb-2"
                                style={{ fontSize: "0.75rem" }}
                              >
                                Hapus Paket Peta
                              </div>
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm p-2 rounded-circle shadow-sm"
                                title="Hapus Semua Data Peta Termasuk Semua Layer di Dalamnya"
                                onClick={() => deleteGisData(item.id)}
                              >
                                <i
                                  className="bi bi-trash3-fill d-block"
                                  style={{ fontSize: "1rem" }}
                                ></i>
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminGis;
