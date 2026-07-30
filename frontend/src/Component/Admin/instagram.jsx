import React, { useState, useEffect } from "react";
import NavSide from "./navSide";
import axios from "axios";
import EmbedInstagram from "./embedIg";
import NoData from "../Error/NoData";
import handleUnauthorized from "./unouthorized";
import { useTranslation } from "react-i18next";
import Swal from "sweetalert2";

function Instagram() {
  const [instagramList, setInstagramList] = useState([]);
  const [linkIg, setLinkIg] = useState("");
  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();
  const [editIgModal, setEditIgModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [modlLinkIg, setModlLinkIg] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (window.instgrm && window.instgrm.Embeds) {
      window.instgrm.Embeds.process();
    }
  }, []);

  useEffect(() => {
    getInstagramData();
  }, []);

  const createInstagramData = async (e) => {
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
        "http://127.0.0.1:8000/api/admin/instagram",
        {
          linkInstagram: linkIg,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setLinkIg("");
      await getInstagramData(false);
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data berhasil ditambahkan.",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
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

  const getInstagramData = async (showLoading = true) => {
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
      const res = await axios.get("http://127.0.0.1:8000/api/admin/instagram", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setInstagramList(res.data.instagram);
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

  const updateInstagramData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("linkInstagram", modlLinkIg);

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
        `http://127.0.0.1:8000/api/admin/instagram/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      setModlLinkIg("");
      setEditIgModal(false);
      await getInstagramData(false);
      Swal.close();
      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data berhasil diperbarui.",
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

  const openEditModalIg = (instagram) => {
    setEditIgModal(true);
    setEditId(instagram.uuid);
    setModlLinkIg(instagram.linkInstagram);
  };

  const deleteInstagramData = async (uuid) => {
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
        `http://127.0.0.1:8000/api/admin/instagram/delete/${uuid}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await getInstagramData(false);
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
  return (
    <div>
      <NavSide />
      <div style={{ display: "flex" }} className="bg-light min-vh-100">
        <NavSide />
        <div className="flex-grow-1 p-4">
          {/* Header Title Card */}
          <section className="mb-4">
            <div className="container p-0">
              <div className="row">
                <div className="col">
                  <div
                    className="card text-white p-4 border-0 shadow-sm"
                    style={{ backgroundColor: "#F16022" }}
                  >
                    <h3 className="m-0 fw-bold">{t("instagram_page_title")}</h3>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Create Data Form */}
          <section className="mb-4">
            <div className="container p-0">
              <div className="row">
                <div className="col">
                  <div className="card p-4 border-0 shadow-sm">
                    <h4 className="text-secondary mb-3 fw-semibold">
                      {t("create_data_title")}
                    </h4>
                    <form onSubmit={createInstagramData}>
                      <div className="mb-4">
                        <label
                          htmlFor="instagramLink"
                          className="form-label fw-medium text-muted"
                        >
                          {t("instagram_link_label")}
                        </label>
                        <input
                          type="text"
                          id="instagramLink"
                          className="form-control"
                          value={linkIg}
                          onChange={(e) => setLinkIg(e.target.value)}
                          placeholder="e.g., https://www.instagram.com/p/C7u1Pj6yQ_P/"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="btn text-white px-4 py-2 shadow-sm"
                        style={{ backgroundColor: "#115258" }}
                      >
                        <i className="fas fa-plus me-2"></i>
                        {t("add_data_button")}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Post List Display */}
          <section className="mb-4">
            <div className="container p-0">
              <div className="row">
                <div className="col">
                  <div className="card p-4 border-0 shadow-sm">
                    <h4 className="text-secondary mb-4 fw-semibold">
                      {t("post_data_title")}
                    </h4>

                    {loading && (
                      <div className="text-center py-5 text-muted">
                        <i className="fas fa-spinner fa-spin fa-2x mb-2 d-block"></i>
                        {t("loading_message")}
                      </div>
                    )}

                    {!loading && error && (
                      <div className="alert alert-danger border-0 shadow-sm">
                        <i className="fas fa-exclamation-circle me-2"></i>
                        {error.message || "Failed to load data."}
                      </div>
                    )}

                    {!loading &&
                      !error &&
                      (instagramList.length > 0 ? (
                        <div className="row g-4">
                          {" "}
                          {/* Menggunakan g-4 untuk jarak antar kolom yang konsisten */}
                          {instagramList.map((instagram) => (
                            <div
                              key={instagram.uuid}
                              className="col-md-6 col-lg-4"
                            >
                              {/* Pembungkus post untuk memberikan batas card yang jelas */}
                              <div className="card h-100 p-2 border shadow-sm bg-white">
                                <div className="ratio ratio-1x1 bg-light rounded overflow-hidden mb-2">
                                  <EmbedInstagram
                                    url={instagram.linkInstagram}
                                  />
                                </div>
                                <div className="p-2 d-flex gap-2 mt-auto">
                                  <button
                                    className="btn btn-sm btn-warning flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-1 shadow-sm"
                                    onClick={() => openEditModalIg(instagram)}
                                  >
                                    <i className="fas fa-edit"></i>{" "}
                                    {t("edit_button")}
                                  </button>
                                  <button
                                    className="btn btn-sm btn-danger flex-grow-1 py-2 d-flex align-items-center justify-content-center gap-1 shadow-sm"
                                    onClick={() =>
                                      deleteInstagramData(instagram.uuid)
                                    }
                                  >
                                    <i className="fas fa-trash-alt"></i>{" "}
                                    {t("delete_button_short")}
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <NoData />
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Edit Modal */}
          {editIgModal && (
            <div
              className="modal show fade d-block"
              tabIndex="-1"
              style={{
                backgroundColor: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(4px)",
              }}
            >
              <div className="modal-dialog modal-dialog-centered">
                {" "}
                {/* Menambahkan modal-dialog-centered agar posisi modal pas di tengah layar */}
                <div className="modal-content border-0 shadow-lg">
                  <form onSubmit={updateInstagramData}>
                    <div className="modal-header border-0 pb-0">
                      <h5 className="modal-title fw-bold text-secondary">
                        {t("edit_modal_title")}
                      </h5>
                      <button
                        type="button"
                        className="btn-close"
                        onClick={() => setEditIgModal(false)}
                      ></button>
                    </div>
                    <div className="modal-body py-4">
                      <div className="mb-3">
                        <label
                          htmlFor="modalInstagramLink"
                          className="form-label fw-medium text-muted"
                        >
                          {t("instagram_link_label")}
                        </label>
                        <input
                          type="text"
                          id="modalInstagramLink"
                          className="form-control"
                          value={modlLinkIg}
                          onChange={(e) => setModlLinkIg(e.target.value)}
                          placeholder="e.g., https://www.instagram.com/p/C7u1Pj6yQ_P/"
                          required
                        />
                      </div>
                    </div>
                    <div className="modal-footer border-0 pt-0">
                      <button
                        type="button"
                        className="btn btn-light px-3"
                        onClick={() => setEditIgModal(false)}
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
    </div>
  );
}

export default Instagram;
