import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import NavSide from "./navSide";
import NoData from "../Error/NoData";
import handleUnauthorized from "./unouthorized";
import { useTranslation } from "react-i18next";
import DOMPurify from "dompurify";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import Swal from "sweetalert2";

function Bisnis() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();
  const [linkYt, setLinkYt] = useState("");
  const [deskrip_id, setDeskrip_id] = useState("");
  const [deskrip_en, setDeskrip_en] = useState("");
  const [bisnisList, setBisnisList] = useState([]);
  const [displayedBisnis, setDisplayedBisnis] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [editLink, setEditLink] = useState("");
  const [editDeskrip_id, setEditDeskrip_id] = useState("");
  const [editDeskrip_en, setEditDeskrip_en] = useState("");
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });
  const [confirmDeleteModal, setConfirmDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "" });
    }, 3000);
  };
  useEffect(() => {
    getBisnisData();
  }, []);
  const getBisnisData = async (showLoading = true) => {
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
        "http://127.0.0.1:8000/api/admin/bisnis",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setBisnisList(response.data.bisnis);
      if (response.data.bisnis && response.data.bisnis.length > 0) {
        setDisplayedBisnis(response.data.bisnis[0]);
      } else {
        setDisplayedBisnis(null);
      }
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

  const sanitizedDisplayedDescriptionId = displayedBisnis
    ? DOMPurify.sanitize(displayedBisnis.deskripsi_bisnis_id || "")
    : "";
  const sanitizedDisplayedDescriptionEn = displayedBisnis
    ? DOMPurify.sanitize(displayedBisnis.deskripsi_bisnis_en || "")
    : "";

  const addBisnisPage = async (e) => {
    e.preventDefault();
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
        "http://127.0.0.1:8000/api/admin/bisnis",
        {
          link_video: linkYt,
          deskripsi_bisnis_id: deskrip_id,
          deskripsi_bisnis_en: deskrip_en,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setLinkYt("");
      setDeskrip_id("");
      setDeskrip_en("");
      await getBisnisData(false);
      Swal.close();
      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data alamat berhasil dibuat.",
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
  const confirmDeleteAction = async (uuid) => {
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
      await axios.delete(`http://127.0.0.1:8000/api/admin/bisnis/${uuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await getBisnisData(false);
      Swal.close();

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data bisnis berhasil dihapus.",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      Swal.close();
      Swal.fire({
        icon: "error",
        title: "Gagal menghapus data!",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  const openEditModal = (bisnisItem) => {
    setEditModal(true);
    setEditId(bisnisItem.uuid);
    setEditLink(bisnisItem.link_video);
    setEditDeskrip_id(bisnisItem.deskripsi_bisnis_id || "");
    setEditDeskrip_en(bisnisItem.deskripsi_bisnis_en || "");
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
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
        `http://127.0.0.1:8000/api/admin/bisnis/${editId}`,
        {
          link_video: editLink,
          deskripsi_bisnis_id: editDeskrip_id,
          deskripsi_bisnis_en: editDeskrip_en,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setEditModal(false);
      getBisnisData(false);
      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data alamat berhasil diperbarui.",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (error) {
      showNotification("Gagal mengedit data", "error");
      console.error("Error editing data:", error);
    }
  };

  return (
    <div className="d-flex flex-column flex-md-row">
      <div
        style={{ width: "260px", flexShrink: 0 }}
        className="flex-grow-1 flex-md-grow-0"
      >
        <NavSide />
      </div>
      <div className="flex-grow-1 p-3 p-md-4 p-lg-5 bg-light min-vh-100">
        <div className="container p-0">
          {/* SECTION 1: HEADER & INPUT DATA */}
          <section className="mb-5">
            {/* Header Halaman Utama */}
            <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
              <div>
                <h3 className="fw-bold text-dark m-0 animate__animated animate__fadeInLeft">
                  {t("bisnis_page_header_title")}
                </h3>
              </div>
              <div
                style={{
                  width: "50px",
                  height: "5px",
                  backgroundColor: "#F16022",
                  borderRadius: "10px",
                }}
              ></div>
            </div>

            <div className="row">
              <div className="col-12">
                <div className="card border-0 shadow-sm rounded-3 overflow-hidden">
                  {/* Subheader Form */}
                  <div
                    className="card-header border-0 p-4 text-white d-flex align-items-center gap-3"
                    style={{ backgroundColor: "#115258" }}
                  >
                    <div
                      className="d-flex align-items-center justify-content-center bg-white bg-opacity-20 rounded-circle"
                      style={{ width: "35px", height: "35px" }}
                    >
                      <i className="fas fa-plus fs-6 text-white"></i>
                    </div>
                    <h5 className="m-0 fw-semibold tracking-wide">
                      {t("create_bisnis_page_title")}
                    </h5>
                  </div>

                  <div className="card-body p-4 bg-white">
                    <form onSubmit={addBisnisPage}>
                      <div className="row">
                        {/* Input Link YouTube */}
                        <div className="col-12 mb-4">
                          <label
                            htmlFor="linkYoutube"
                            className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2"
                          >
                            <i className="fab fa-youtube text-muted"></i>
                            {t("form_label_youtube_link")}
                          </label>
                          <input
                            type="text"
                            id="linkYoutube"
                            className="form-control form-control-lg border shadow-sm"
                            style={{
                              borderRadius: "8px",
                              fontSize: "14px",
                              borderColor: "#dee2e6",
                            }}
                            value={linkYt}
                            onChange={(e) => setLinkYt(e.target.value)}
                            required
                          />
                        </div>

                        {/* Kolom Deskripsi Bahasa Indonesia */}
                        <div className="col-md-6 mb-4">
                          <label
                            htmlFor="deskripsiHalaman_id"
                            className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2"
                          >
                            <i className="fas fa-language text-muted"></i>
                            {t("form_label_description_id")}
                          </label>
                          <div className="shadow-sm rounded-2 overflow-hidden">
                            <CKEditor
                              editor={ClassicEditor}
                              data={deskrip_id}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                setDeskrip_id(data);
                              }}
                            />
                          </div>
                        </div>

                        {/* Kolom Deskripsi English */}
                        <div className="col-md-6 mb-4">
                          <label
                            htmlFor="deskripsiHalaman_en"
                            className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2"
                          >
                            <i className="fas fa-globe text-muted"></i>
                            {t("form_label_description_en")}
                          </label>
                          <div className="shadow-sm rounded-2 overflow-hidden">
                            <CKEditor
                              editor={ClassicEditor}
                              data={deskrip_en}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                setDeskrip_en(data);
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Submit Button */}
                      <div className="border-top pt-4 d-flex justify-content-end">
                        <button
                          type="submit"
                          className="btn btn-lg text-white px-4 py-2.5 fw-semibold shadow-sm d-flex align-items-center gap-2"
                          style={{
                            backgroundColor: "#115258",
                            borderRadius: "8px",
                            fontSize: "14px",
                          }}
                        >
                          <i className="fas fa-save small"></i>
                          {t("button_add_data")}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: LIST DATA GRID (Serasi dengan Konsep Modul Carousel) */}
          <section className="mb-4">
            <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
              <div>
                <h4 className="fw-bold text-dark m-0">{t("data_title")}</h4>
              </div>
              <div
                style={{
                  width: "50px",
                  height: "5px",
                  backgroundColor: "#115258",
                  borderRadius: "10px",
                }}
              ></div>
            </div>

            {/* Grid Cards Area */}
            <div className="row g-4">
              {bisnisList.length > 0 ? (
                bisnisList.map((bisnisItem, index) => {
                  // Pembersihan link YouTube agar selalu aman masuk iframe embed
                  const getEmbedUrl = (url) => {
                    if (!url) return "";
                    const regExp =
                      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
                    const match = url.match(regExp);
                    return match && match[2].length === 11
                      ? `https://www.youtube.com/embed/${match[2]}`
                      : url;
                  };

                  return (
                    <div
                      className="col-12 col-md-6 col-lg-4"
                      key={bisnisItem.uuid}
                    >
                      <div className="card h-100 border-0 shadow-sm rounded-3 overflow-hidden bg-white">
                        {/* YouTube Embed Player as Card Header Image */}
                        <div className="ratio ratio-16x9 bg-dark shadow-sm">
                          <iframe
                            src={getEmbedUrl(bisnisItem.link_video)}
                            title={`YouTube video ${index + 1}`}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                        </div>

                        {/* Card Content Body */}
                        <div className="card-body p-4 d-flex flex-column">
                          <div className="d-flex justify-content-between align-items-center mb-3">
                            <span
                              className="badge bg-light text-secondary border px-2 py-1.5 rounded"
                              style={{ fontSize: "11px" }}
                            >
                              {t("table_no")} #{index + 1}
                            </span>
                          </div>

                          {/* Render Deskripsi Multibahasa dengan Line Clamp */}
                          <div className="flex-grow-1">
                            <div
                              className="text-muted small description-limit text-truncate-custom"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: "3",
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                whiteSpace: "normal",
                                minHeight: "4.5em",
                                lineHeight: "1.6",
                              }}
                              dangerouslySetInnerHTML={{
                                __html:
                                  i18n.language === "id"
                                    ? DOMPurify.sanitize(
                                        bisnisItem.deskripsi_bisnis_id,
                                      )
                                    : DOMPurify.sanitize(
                                        bisnisItem.deskripsi_bisnis_en,
                                      ),
                              }}
                            />
                          </div>

                          {/* Action Buttons Footer di dalam Card */}
                          <div className="d-flex gap-2 mt-4 pt-3 border-top">
                            <button
                              className="btn btn-warning btn-sm d-flex align-items-center justify-content-center gap-2 flex-grow-1 py-2 fw-semibold text-dark"
                              style={{ borderRadius: "6px", fontSize: "13px" }}
                              onClick={() => openEditModal(bisnisItem)}
                            >
                              <i className="fas fa-edit"></i>
                              <span>{t("edit_button")}</span>
                            </button>

                            <button
                              className="btn btn-danger btn-sm d-flex align-items-center justify-content-center gap-2 flex-grow-1 py-2 fw-semibold"
                              style={{ borderRadius: "6px", fontSize: "13px" }}
                              onClick={() =>
                                confirmDeleteAction(bisnisItem.uuid)
                              }
                            >
                              <i className="fas fa-trash"></i>
                              <span>{t("delete_button")}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-12 text-center text-muted py-5">
                  <div className="card p-5 border-0 shadow-sm rounded-3 bg-white">
                    <NoData />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* SECTION 3: MODAL EDIT */}
          <section>
            {editModal && (
              <div
                className="modal show fade d-block"
                tabIndex="-1"
                style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
              >
                <div className="modal-dialog modal-dialog-centered modal-lg">
                  <div className="modal-content border-0 shadow-lg rounded-3">
                    <form onSubmit={handleEditSubmit}>
                      <div className="modal-header border-bottom p-4">
                        <h5 className="modal-title fw-bold text-dark">
                          {t("edit_modal_title")}
                        </h5>
                        <button
                          type="button"
                          className="btn-close"
                          onClick={() => setEditModal(false)}
                        ></button>
                      </div>
                      <div className="modal-body p-4">
                        {/* Edit Link Youtube */}
                        <div className="mb-4">
                          <label
                            htmlFor="editLinkYoutube"
                            className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2"
                          >
                            <i className="fab fa-youtube text-muted"></i>
                            {t("form_label_youtube_link")}
                          </label>
                          <input
                            type="text"
                            id="editLinkYoutube"
                            className="form-control form-control-lg border shadow-sm"
                            style={{ borderRadius: "8px", fontSize: "14px" }}
                            value={editLink}
                            onChange={(e) => setEditLink(e.target.value)}
                            required
                          />
                        </div>

                        {/* Edit Deskripsi ID */}
                        <div className="mb-4">
                          <label
                            htmlFor="editDeskripsiId"
                            className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2"
                          >
                            <i className="fas fa-language text-muted"></i>
                            Deskripsi (ID)
                          </label>
                          <div className="shadow-sm rounded-2 overflow-hidden">
                            <CKEditor
                              editor={ClassicEditor}
                              data={editDeskrip_id}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                setEditDeskrip_id(data);
                              }}
                            />
                          </div>
                        </div>

                        {/* Edit Deskripsi EN */}
                        <div className="mb-3">
                          <label
                            htmlFor="editDeskripsiEn"
                            className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2"
                          >
                            <i className="fas fa-globe text-muted"></i>
                            {t("form_label_description_en")}
                          </label>
                          <div className="shadow-sm rounded-2 overflow-hidden">
                            <CKEditor
                              editor={ClassicEditor}
                              data={editDeskrip_en}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                setEditDeskrip_en(data);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="modal-footer border-top p-3 bg-light">
                        <button
                          type="button"
                          className="btn btn-secondary px-4 py-2"
                          style={{ borderRadius: "6px", fontSize: "14px" }}
                          onClick={() => setEditModal(false)}
                        >
                          {t("admin_close_button")}
                        </button>
                        <button
                          style={{
                            backgroundColor: "#5C522A",
                            color: "white",
                            borderRadius: "6px",
                            fontSize: "14px",
                          }}
                          type="submit"
                          className="btn px-4 py-2 fw-semibold shadow-sm"
                        >
                          {t("admin_save_changes_button")}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
export default Bisnis;
