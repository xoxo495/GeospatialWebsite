import React, { useState, useEffect } from "react";
import axios from "axios";
import NavSide from "./navSide";
import handleUnauthorized from "./unouthorized";
import { useTranslation } from "react-i18next";
import Swal from "sweetalert2";

function Youtube() {
  const [listYt, setListYt] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token");
  const { t } = useTranslation();
  const [createLinkYt, setCreateLinkYt] = useState("");
  const [editYtModal, setEditYtModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [editLinkYt, setEditLinkYt] = useState("");

  useEffect(() => {
    getYtData();
  }, [token]);

  const getYtData = async (showLoading = true) => {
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
      const res = await axios.get("http://127.0.0.1:8000/api/admin/youtube", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setListYt(res.data.youtube);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal memuat data",
        text: error.response?.data?.message || error.message,
      });
    } finally {
      if (showLoading) Swal.close();
    }
  };

  const createYtData = async (e) => {
    e.preventDefault();
    if (!createLinkYt.trim()) {
      alert(t("invalid_youtube_link"));
      return;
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
      await axios.post(
        "http://127.0.0.1:8000/api/admin/youtube",
        { linkYoutube: createLinkYt },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
      setCreateLinkYt("");
      await getYtData(false);
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data berhasil ditambahkan.",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal menyimpan data!",
        text:
          error.response?.data?.message ||
          "Terjadi kesalahan saat menyimpan data.",
        confirmButtonColor: "#d33",
      });
    }
  };

  const openEditModal = (youtube) => {
    setEditYtModal(true);
    setEditId(youtube.uuid);
    setEditLinkYt(youtube.linkYoutube);
  };

  const editYtData = async (e) => {
    e.preventDefault();
    if (!editLinkYt.trim()) {
      alert(t("invalid_youtube_link"));
      return;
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
      await axios.post(
        `http://127.0.0.1:8000/api/admin/youtube/${editId}`,
        { linkYoutube: editLinkYt },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
      setEditYtModal(false);
      await getYtData(false);
      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data berhasil diperbarui.",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal memperbarui data",
        text: err.response?.data?.message || err.message,
      });
    }
  };

  const deleteDataYt = async (uuid) => {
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
      await axios.delete(
        `http://127.0.0.1:8000/api/admin/youtube/delete/${uuid}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await getYtData(false);
      Swal.close();
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data karir berhasil dihapus.",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal menghapus data!",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  return (
    <div style={{ display: "flex" }}>
      <NavSide />
      <div className="flex-grow-1 p-4 bg-light">
        {/* Header Title Card */}
        <section className="mb-4">
          <div className="container p-0">
            <div className="row">
              <div className="col">
                <div
                  className="card text-white p-4 border-0 shadow-sm"
                  style={{ backgroundColor: "#F16022" }}
                >
                  <h3 className="m-0 fw-bold">{t("youtube_page_title")}</h3>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Form Input Card */}
        <section className="mb-4">
          <div className="container p-0">
            <div className="row">
              <div className="col">
                <div className="card p-4 border-0 shadow-sm">
                  <h4 className="text-success mb-3 fw-semibold">
                    {t("create_youtube_data_title")}
                  </h4>
                  <form onSubmit={createYtData}>
                    <div className="mb-4">
                      <label
                        htmlFor="youtubeFrameLink"
                        className="form-label fw-medium text-muted"
                      >
                        {t("youtube_link_frame_label")}
                      </label>
                      <input
                        value={createLinkYt}
                        onChange={(e) => setCreateLinkYt(e.target.value)}
                        type="text"
                        className="form-control"
                        id="youtubeFrameLink"
                        placeholder="e.g., https://www.youtube.com/embed/VIDEO_ID"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="btn text-white px-4 py-2 shadow-sm"
                      style={{ backgroundColor: "#115258" }}
                    >
                      <i className="fas fa-plus me-2"></i>
                      {t("add_youtube_data_button")}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Video Gallery Grid */}
        <section className="mb-4">
          <div className="container p-0">
            <div className="row">
              <div className="col">
                <div className="card p-4 border-0 shadow-sm">
                  <h4 className="text-secondary mb-4 fw-semibold">
                    {t("youtube_video_data_title")}
                  </h4>

                  {loading ? (
                    <div className="text-center py-5 text-muted">
                      <i className="fas fa-spinner fa-spin fa-2x mb-2 d-block"></i>
                      {t("loading_message")}
                    </div>
                  ) : error ? (
                    <div className="alert alert-danger border-0 shadow-sm">
                      <i className="fas fa-exclamation-circle me-2"></i>
                      {error.message || "Failed to load data."}
                    </div>
                  ) : listYt.length > 0 ? (
                    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                      {listYt.map((youtube) => (
                        <div key={youtube.uuid} className="col">
                          <div className="card h-100 border shadow-sm overflow-hidden bg-white">
                            {/* Menggunakan Bootstrap 5 Ratio utility untuk 16:9 yang sempurna */}
                            <div className="ratio ratio-16x9 bg-black">
                              <iframe
                                src={
                                  youtube.linkYoutube.includes("watch?v=")
                                    ? youtube.linkYoutube.replace(
                                        "watch?v=",
                                        "embed/",
                                      )
                                    : youtube.linkYoutube
                                }
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                              ></iframe>
                            </div>
                            <div className="card-body d-flex flex-column justify-content-end p-3">
                              <div className="d-flex gap-2">
                                <button
                                  className="btn btn-sm btn-warning flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-1 shadow-sm"
                                  onClick={() => openEditModal(youtube)}
                                >
                                  <i className="fas fa-edit"></i>
                                  <span>{t("edit_button")}</span>
                                </button>
                                <button
                                  className="btn btn-sm btn-danger flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-1 shadow-sm"
                                  onClick={() => deleteDataYt(youtube.uuid)}
                                >
                                  <i className="fas fa-trash-alt"></i>
                                  <span>{t("delete_button_short")}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-5 text-muted">
                      <i className="fab fa-youtube d-block mb-2 fa-3x text-black-50"></i>
                      <h5 className="fw-medium">{t("no_youtube_data")}</h5>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Edit Modal */}
        {editYtModal && (
          <div
            className="modal show fade d-block"
            tabIndex="-1"
            style={{
              backgroundColor: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
            }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg">
                <form onSubmit={editYtData}>
                  <div className="modal-header border-0 pb-0">
                    <h5 className="modal-title fw-bold text-secondary">
                      {t("edit_youtube_link_title")}
                    </h5>
                    <button
                      type="button"
                      onClick={() => setEditYtModal(false)}
                      className="btn-close"
                    ></button>
                  </div>
                  <div className="modal-body py-4">
                    <div className="mb-3">
                      <label
                        htmlFor="modalYoutubeLink"
                        className="form-label fw-medium text-muted"
                      >
                        {t("youtube_link_frame_label")}
                      </label>
                      <input
                        value={editLinkYt}
                        onChange={(e) => setEditLinkYt(e.target.value)}
                        type="text"
                        className="form-control"
                        id="modalYoutubeLink"
                        placeholder="e.g., https://www.youtube.com/embed/VIDEO_ID"
                        required
                      />
                    </div>
                  </div>
                  <div className="modal-footer border-0 pt-0">
                    <button
                      type="button"
                      className="btn btn-light px-3"
                      onClick={() => setEditYtModal(false)}
                    >
                      {t("close_button")}
                    </button>
                    <button type="submit" className="btn btn-primary px-4">
                      {t("update_button")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Youtube;
