import React, { useState, useEffect } from "react";
import NavSide from "./navSide";
import axios from "axios";
import NoData from "../Error/NoData";
import handleUnauthorized from "./unouthorized";
import { useTranslation } from "react-i18next";
import DOMPurify from "dompurify";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import Swal from "sweetalert2";

function Berita() {
  const [judulBerita, setJudulBerita] = useState("");
  const [judulBeritaEn, setJudulBeritaEn] = useState("");
  const [deskipBeritaEn, setDeskripBeritaEn] = useState("");
  const [deskipBerita, setDeskripBerita] = useState("");
  const [imgBerita, setImgBerita] = useState("");
  const [beritaList, setBeritaList] = useState([]);
  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();
  const [locations, setLocations] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [selectedLocationName, setSelectedLocationName] = useState("");
  const [editModal, setEditModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [editJudul, setEditJudul] = useState({
    judul_berita_id: "",
    judul_berita_en: "",
  });
  const [editDeskrip, setEditDeskrip] = useState({
    deskripsi_berita_id: "",
    deskripsi_berita_en: "",
  });
  const [editImg, setEditImg] = useState(null);
  const [editLocationId, setEditLocationId] = useState("");
  const [editLocationName, setEditLocationName] = useState("");

  const getLocations = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/location", {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Menyesuaikan struktur response dari backend (bisa res.data.location atau res.data.data)
      setLocations(res.data.location || res.data.data || res.data || []);
    } catch (error) {
      console.error("Gagal mengambil data lokasi:", error);
    }
  };

  const handleBeritaLocationChange = (e) => {
    const locId = e.target.value;
    setSelectedLocationId(locId);

    if (!locId) {
      setSelectedLocationName("");
      return;
    }

    const foundLoc = locations.find((loc) => loc.id === parseInt(locId));
    setSelectedLocationName(foundLoc ? foundLoc.name : "");
  };

  // Panggil saat halaman/komponen pertama kali di-load
  useEffect(() => {
    getLocations();
  }, []);

  const getBeritaData = async (showLoading = true) => {
    if (showLoading) {
      Swal.fire({
        title: "Memuat data...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
    }
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/api/admin/berita/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setBeritaList(response.data.berita);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal memuat data",
        text: error.response?.data?.message || error.message,
      });
    } finally {
      if (showLoading) Swal.close();
    }
  };
  useEffect(() => {
    getBeritaData();
  }, []);

  const addBeritaData = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("judul_berita_id", judulBerita);
    formData.append("judul_berita_en", judulBeritaEn);
    formData.append("deskripsi_berita_id", deskipBerita);
    formData.append("deskripsi_berita_en", deskipBeritaEn);
    formData.append("image_berita", imgBerita);

    // 🔹 Append data lokasi jika dipilih
    if (selectedLocationId) {
      formData.append("location_id", selectedLocationId);
      formData.append("location_name", selectedLocationName);
    }

    try {
      Swal.fire({
        title: "Menyimpan data...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      await axios.post("http://127.0.0.1:8000/api/admin/berita", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Reset State Form
      setJudulBerita("");
      setJudulBeritaEn("");
      setDeskripBerita("");
      setDeskripBeritaEn("");
      setImgBerita("");
      setSelectedLocationId("");
      setSelectedLocationName("");

      await getBeritaData(false);

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data berita berhasil ditambahkan.",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: "Gagal Menambahkan Data Berita",
      });
    }
  };

  const handleEditBeritaLocationChange = (e) => {
    const locId = e.target.value;
    setEditLocationId(locId);

    if (!locId) {
      setEditLocationName("");
      return;
    }

    const foundLoc = locations.find((loc) => loc.id === parseInt(locId));
    setEditLocationName(foundLoc ? foundLoc.name : "");
  };

  const editBeritaData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("judul_berita_id", editJudul.judul_berita_id);
    formData.append("judul_berita_en", editJudul.judul_berita_en);
    formData.append("deskripsi_berita_id", editDeskrip.deskripsi_berita_id);
    formData.append("deskripsi_berita_en", editDeskrip.deskripsi_berita_en);

    if (editImg) {
      formData.append("image_berita", editImg);
    }
    formData.append("location_id", editLocationId || "");
    formData.append("location_name", editLocationName || "");

    try {
      Swal.fire({
        title: "Menyimpan data...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      await axios.post(
        `http://127.0.0.1:8000/api/admin/berita/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      setEditJudul({ judul_berita_id: "", judul_berita_en: "" });
      setEditDeskrip({ deskripsi_berita_id: "", deskripsi_berita_en: "" });
      setEditLocationId("");
      setEditLocationName("");
      setEditImg(null);
      setEditModal(false);

      await getBeritaData(false);
      Swal.close();

      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data berita berhasil diperbarui.",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal memperbarui data",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  const deleteBeritaData = async (uuid) => {
    const confirmResult = await Swal.fire({
      title: "Apakah Anda yakin?",
      text: "Data ini akan dihapus secara permanen!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, hapus",
      cancelButtonText: "Batal",
    });

    if (!confirmResult.isConfirmed) return;
    Swal.fire({
      title: "Menghapus data...",
      text: "Harap tunggu sebentar",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      await axios.delete(`http://127.0.0.1:8000/api/admin/berita/${uuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      await getBeritaData(false);
      Swal.close();
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data karir berhasil dihapus.",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal menghapus data!",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  function openEditModal(berita) {
    setEditJudul({
      judul_berita_id: berita.judul_berita_id,
      judul_berita_en: berita.judul_berita_en,
    });
    setEditDeskrip({
      deskripsi_berita_id: berita.deskripsi_berita_id,
      deskripsi_berita_en: berita.deskripsi_berita_en,
    });
    setEditLocationId(berita.location_id || "");
    setEditLocationName(berita.location_name || "");
    setEditImg(null);
    setEditId(berita.uuid);
    setEditModal(true);
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImgBerita(file);
  };

  return (
    <div>
      <NavSide />
      <div className="flex-grow-1 p-4 bg-light">
        <div className="container">
          {/* SECTION 1: HEADER & FORM ADD DATA */}
          <section className="mb-5">
            {/* Header Strip Utama */}
            <div
              className="card border-0 shadow-sm mb-4"
              style={{ borderLeft: "6px solid #F16022" }}
            >
              <div
                className="card-body p-3 text-white"
                style={{
                  backgroundColor: "#115258",
                  borderRadius: "0 8px 8px 0",
                }}
              >
                <h3 className="m-0 fw-bold">{t("berita_page_header_title")}</h3>
              </div>
            </div>

            {/* Card Form */}
            <div className="card border-0 shadow-sm p-4">
              <div className="border-bottom pb-2 mb-4">
                <h5 className="fw-bold m-0 text-secondary">
                  {t("add_data_title")}
                </h5>
              </div>

              <form onSubmit={addBeritaData} encType="multipart/form-data">
                {/* Grid Judul Berdampingan */}
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-muted">
                      {t("berita_title_id_label")}
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg shadow-sm"
                      style={{ borderRadius: "8px" }}
                      value={judulBerita}
                      onChange={(e) => setJudulBerita(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold text-muted">
                      {t("berita_title_en_label")}
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-lg shadow-sm"
                      style={{ borderRadius: "8px" }}
                      value={judulBeritaEn}
                      onChange={(e) => setJudulBeritaEn(e.target.value)}
                      required
                    />
                  </div>

                  {/* Dropdown Lokasi Berita */}
                  <div className="mb-3">
                    <label className="form-label fw-semibold text-muted">
                      Pilih Lokasi (Opsional)
                    </label>
                    <select
                      className="form-select form-select-lg shadow-sm"
                      style={{ borderRadius: "8px" }}
                      value={selectedLocationId}
                      onChange={handleBeritaLocationChange}
                    >
                      <option value="">-- Pilih Lokasi --</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Deskripsi ID */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-muted d-flex align-items-center gap-2">
                    {t("berita_description_id_label")}
                    <small className="text-danger fw-normal">
                      ({t("berita_image_warning")})
                    </small>
                  </label>
                  <div className="shadow-sm rounded">
                    <CKEditor
                      editor={ClassicEditor}
                      data={deskipBerita}
                      onChange={(event, editor) => {
                        const data = editor.getData();
                        setDeskripBerita(data);
                      }}
                    />
                  </div>
                </div>

                {/* Deskripsi EN */}
                <div className="mb-3">
                  <label className="form-label fw-semibold text-muted">
                    {t("berita_description_en_label")}
                  </label>
                  <div className="shadow-sm rounded">
                    <CKEditor
                      editor={ClassicEditor}
                      data={deskipBeritaEn}
                      onChange={(event, editor) => {
                        const data = editor.getData();
                        setDeskripBeritaEn(data);
                      }}
                    />
                  </div>
                </div>

                {/* Input File Image */}
                <div className="row align-items-end g-3 mb-4">
                  <div className="col-md-8">
                    <label className="form-label fw-semibold text-muted">
                      {t("berita_image_label")}
                    </label>
                    <input
                      type="file"
                      className="form-control shadow-sm"
                      style={{ borderRadius: "8px" }}
                      onChange={handleFileChange}
                    />
                  </div>
                  <div className="col-md-4 text-end">
                    <button
                      type="submit"
                      className="btn text-white w-100 fw-semibold px-4 py-2 shadow-sm"
                      style={{
                        backgroundColor: "#F16022",
                        borderRadius: "8px",
                      }}
                    >
                      <i className="fas fa-plus me-2"></i>
                      {t("button_add_data")}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </section>

          {/* SECTION 2: DATA GRID / TABLE */}
          <section className="mb-5">
            {/* Header Data */}
            <div className="card border-0 shadow-sm mb-3">
              <div
                className="card-body p-3 text-white"
                style={{ backgroundColor: "#115258", borderRadius: "8px" }}
              >
                <h5 className="m-0 fw-bold d-flex align-items-center">
                  <i
                    className="fas fa-newspaper me-2"
                    style={{ color: "#F16022" }}
                  ></i>
                  {t("berita_data_header_title")}
                </h5>
              </div>
            </div>

            {/* Table Card */}
            <div className="card border-0 shadow-sm p-3">
              <div className="table-responsive">
                <table className="table table-hover align-middle m-0">
                  <thead className="table-light text-secondary">
                    <tr>
                      <th className="text-center" width="5%">
                        {t("table_no")}
                      </th>
                      <th width="20%">{t("table_berita_title_id")}</th>
                      <th width="20%">{t("table_berita_title_en")}</th>
                      <th width="20%">{t("table_berita_content_id")}</th>
                      <th width="20%">{t("table_berita_content_en")}</th>
                      <th className="text-center" width="10%">
                        {t("table_berita_photo")}
                      </th>
                      <th className="text-center" width="5%">
                        {t("table_action")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {beritaList.length > 0 ? (
                      beritaList.map((berita, index) => (
                        <tr key={berita.uuid}>
                          <td className="text-center fw-semibold text-muted">
                            {index + 1}
                          </td>
                          <td style={{ maxWidth: "150px" }}>
                            <div className="text-truncate fw-medium">
                              {berita.judul_berita_id}
                            </div>
                          </td>
                          <td style={{ maxWidth: "150px" }}>
                            <div className="text-truncate text-muted">
                              {berita.judul_berita_en}
                            </div>
                          </td>
                          <td style={{ maxWidth: "200px" }}>
                            <div
                              className="text-muted small text-truncate"
                              style={{
                                maxHeight: "3.6em",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "normal",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                              }}
                              dangerouslySetInnerHTML={{
                                __html: berita.deskripsi_berita_id,
                              }}
                            />
                          </td>
                          <td style={{ maxWidth: "200px" }}>
                            <div
                              className="text-muted small text-truncate"
                              style={{
                                maxHeight: "3.6em",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "normal",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                              }}
                              dangerouslySetInnerHTML={{
                                __html: berita.deskripsi_berita_en,
                              }}
                            />
                          </td>
                          <td className="text-center">
                            <img
                              src={`http://localhost:8000/Berita/${encodeURIComponent(berita.image_berita)}`}
                              alt={t("alt_text_news_image")}
                              className="rounded shadow-sm"
                              style={{
                                width: "60px",
                                height: "45px",
                                objectFit: "cover",
                                border: "1px solid #eee",
                              }}
                            />
                          </td>
                          <td>
                            <div className="d-flex justify-content-center gap-2">
                              <button
                                className="btn btn-sm btn-outline-warning d-flex align-items-center justify-content-center px-2 py-1"
                                style={{ borderRadius: "6px" }}
                                onClick={() => openEditModal(berita)}
                                title={t("edit_button")}
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center px-2 py-1"
                                style={{ borderRadius: "6px" }}
                                onClick={() => deleteBeritaData(berita.uuid)}
                                title={t("delete_button")}
                              >
                                <i className="fas fa-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="text-center text-muted py-5">
                          <NoData />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* SECTION 3: EDIT MODAL (CENTERED & MODERN) */}
          {/* SECTION 3: EDIT MODAL */}
          {editModal && (
            <div
              className="modal show fade d-block"
              style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
              tabIndex="-1"
            >
              <div className="modal-dialog modal-lg modal-dialog-centered">
                <div
                  className="modal-content border-0 shadow-lg"
                  style={{ borderRadius: "12px", overflow: "hidden" }}
                >
                  <form onSubmit={editBeritaData} encType="multipart/form-data">
                    <div
                      className="modal-header text-white px-4 py-3"
                      style={{ backgroundColor: "#115258" }}
                    >
                      <h5 className="modal-title fw-bold">
                        {t("edit_news_modal_title")}
                      </h5>
                      <button
                        type="button"
                        onClick={() => setEditModal(false)}
                        className="btn-close btn-close-white"
                      ></button>
                    </div>
                    <div
                      className="modal-body p-4"
                      style={{ maxHeight: "70vh", overflowY: "auto" }}
                    >
                      {/* Judul ID */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-muted">
                          {t("news_title_id_label")}
                        </label>
                        <input
                          type="text"
                          value={editJudul.judul_berita_id}
                          onChange={(e) =>
                            setEditJudul((prev) => ({
                              ...prev,
                              judul_berita_id: e.target.value,
                            }))
                          }
                          className="form-control form-control-lg shadow-sm"
                          style={{ borderRadius: "8px" }}
                          required
                        />
                      </div>

                      {/* Judul EN */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-muted">
                          {t("news_title_en_label")}
                        </label>
                        <input
                          type="text"
                          value={editJudul.judul_berita_en}
                          onChange={(e) =>
                            setEditJudul((prev) => ({
                              ...prev,
                              judul_berita_en: e.target.value,
                            }))
                          }
                          className="form-control form-control-lg shadow-sm"
                          style={{ borderRadius: "8px" }}
                          required
                        />
                      </div>

                      {/* 🔹 Dropdown Lokasi di Modal Edit */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-muted">
                          Pilih Lokasi Berita
                        </label>
                        <select
                          className="form-select form-select-lg shadow-sm"
                          style={{ borderRadius: "8px" }}
                          value={editLocationId}
                          onChange={handleEditBeritaLocationChange}
                        >
                          <option value="">
                            -- Tanpa Lokasi / Pilih Lokasi --
                          </option>
                          {locations.map((loc) => (
                            <option key={loc.id} value={loc.id}>
                              {loc.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Deskripsi ID */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-muted">
                          {t("news_description_id_label")}
                        </label>
                        <div className="shadow-sm rounded">
                          <CKEditor
                            editor={ClassicEditor}
                            data={editDeskrip.deskripsi_berita_id}
                            onChange={(event, editor) => {
                              const data = editor.getData();
                              setEditDeskrip((prev) => ({
                                ...prev,
                                deskripsi_berita_id: data,
                              }));
                            }}
                          />
                        </div>
                      </div>

                      {/* Deskripsi EN */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-muted">
                          {t("news_description_en_label")}
                        </label>
                        <div className="shadow-sm rounded">
                          <CKEditor
                            editor={ClassicEditor}
                            data={editDeskrip.deskripsi_berita_en}
                            onChange={(event, editor) => {
                              const data = editor.getData();
                              setEditDeskrip((prev) => ({
                                ...prev,
                                deskripsi_berita_en: data,
                              }));
                            }}
                          />
                        </div>
                      </div>

                      {/* Upload File Image Edit */}
                      <div className="row g-3 align-items-center">
                        <div className="col-md-8">
                          <label className="form-label fw-semibold text-muted">
                            {t("news_image_label_edit")}
                          </label>
                          <input
                            type="file"
                            onChange={(e) => setEditImg(e.target.files[0])}
                            className="form-control shadow-sm"
                            style={{ borderRadius: "8px" }}
                          />
                        </div>
                        {editJudul.image_berita && (
                          <div className="col-md-4 text-center">
                            <label className="form-label small fw-semibold text-muted d-block text-start">
                              {t("current_image_label")}
                            </label>
                            <img
                              src={`http://localhost:8000/Berita/${encodeURIComponent(
                                editJudul.image_berita,
                              )}`}
                              alt="Preview"
                              className="rounded shadow-sm border"
                              style={{
                                width: "100px",
                                height: "70px",
                                objectFit: "cover",
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="modal-footer bg-light px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setEditModal(false)}
                        className="btn btn-outline-secondary px-4 fw-semibold"
                        style={{ borderRadius: "8px" }}
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="btn text-white px-4 fw-semibold shadow-sm"
                        style={{
                          backgroundColor: "#F16022",
                          borderRadius: "8px",
                        }}
                      >
                        {t("button_save_changes")}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Berita;
