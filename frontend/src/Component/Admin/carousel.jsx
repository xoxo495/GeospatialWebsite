import React, { useState, useEffect } from "react";
import NavSide from "./navSide";
import { useTranslation } from "react-i18next";
import axios from "axios";
import Swal from "sweetalert2";

function Carousel() {
  const [imageCarousel, setImageCarousel] = useState(null);
  const [imageCarouselList, setImageCarouselList] = useState([]);
  const [judulId, setJudulId] = useState("");
  const [bodyId, setBodyId] = useState("");
  const [judulEn, setJudulEn] = useState("");
  const [bodyEn, setBodyEn] = useState("");

  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();

  // modal
  const [editModal, setEditModal] = useState(false);
  const [editText, setEditText] = useState({
    text_carousel_id: "",
    text_carousel_en: "",
  });
  const [editId, setEditId] = useState("");
  const [editImg, setEditImg] = useState(null);

  const formatTanggal = (tanggal) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(tanggal).toLocaleDateString("id-ID", options);
  };

  const getCarouselData = async (showLoading = true) => {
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
      const res = await axios.get("http://127.0.0.1:8000/api/admin/carousel/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setImageCarouselList(res.data.carousel);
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImageCarousel(file);
  };

  const createCarouselData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("text_carousel_id", judulId);
    formData.append("body_text_id", bodyId);
    formData.append("text_carousel_en", judulEn);
    formData.append("body_text_en", bodyEn);
    formData.append("image_carousel", imageCarousel);

    try {
      Swal.fire({
        title: "Menyimpan data...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      await axios.post("http://127.0.0.1:8000/api/admin/carousel", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Reset form
      setImageCarousel(null);
      setJudulId("");
      setBodyId("");
      setJudulEn("");
      setBodyEn("");
      getCarouselData(false);
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data tata kelola berhasil ditambahkan.",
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

  const deleteCarouselData = async (uuid) => {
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
      await axios.delete(`http://127.0.0.1:8000/api/admin/carousel/${uuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      Swal.close();
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data karir berhasil dihapus.",
        showConfirmButton: false,
        timer: 1800,
      });
      getCarouselData(false);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal menghapus data!",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  const editCarouselData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("text_carousel_id", editText.text_carousel_id);
    formData.append("text_carousel_en", editText.text_carousel_en);
    formData.append("body_text_id", editText.body_text_id); // WAJIB
    formData.append("body_text_en", editText.body_text_en); // WAJIB
    if (editImg) {
      formData.append("image_carousel", editImg);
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
        `http://127.0.0.1:8000/api/admin/carousel/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      setEditImg(null);
      setEditText({
        text_carousel_id: "",
        body_text_id: "",
        text_carousel_en: "",
        body_text_en: "",
      });
      setEditModal(false);
      getCarouselData(false);
      Swal.close();
      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data alamat berhasil diperbarui.",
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

  function opendEditModal(carousel) {
    setEditId(carousel.uuid);
    setEditText({
      text_carousel_id: carousel.text_carousel_id,
      body_text_id: carousel.body_text_id,
      text_carousel_en: carousel.text_carousel_en,
      body_text_en: carousel.body_text_en,
    });
    setEditModal(true);
    setEditImg(null);
  }

  useEffect(() => {
    getCarouselData();
  }, []);

  return (
    <div>
      <NavSide />
      <div className="flex-grow-1 p-3 p-md-4 p-lg-5 bg-light min-vh-100">
        <div className="container p-0">
          {/* SECTION 1: HEADER & INPUT DATA */}
          <section className="mb-5">
            {/* Header Halaman Utama */}
            <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
              <div>
                <h3 className="fw-bold text-dark m-0 animate__animated animate__fadeInLeft">
                  {t("carousel_page_title")}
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
                      {t("input_data_title")}
                    </h5>
                  </div>

                  <div className="card-body p-4 bg-white">
                    <form onSubmit={createCarouselData}>
                      <div className="row">
                        {/* Kolom Bahasa Indonesia */}
                        <div className="col-md-6 mb-4">
                          <div className="mb-3">
                            <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                              <i className="fas fa-language text-muted"></i>{" "}
                              {t("carousel_title_id_label")}
                            </label>
                            <input
                              type="text"
                              className="form-control form-control-lg border shadow-sm"
                              style={{
                                borderRadius: "8px",
                                fontSize: "14px",
                                borderColor: "#dee2e6",
                              }}
                              value={judulId}
                              onChange={(e) => setJudulId(e.target.value)}
                              required
                            />
                          </div>
                          <div className="mb-0">
                            <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                              <i className="fas fa-align-left text-muted"></i>{" "}
                              {t("carousel_description_id_label")}
                            </label>
                            <textarea
                              className="form-control border shadow-sm"
                              style={{
                                borderRadius: "8px",
                                fontSize: "14px",
                                borderColor: "#dee2e6",
                              }}
                              rows="3"
                              value={bodyId}
                              onChange={(e) => setBodyId(e.target.value)}
                              required
                            />
                          </div>
                        </div>

                        {/* Kolom English */}
                        <div className="col-md-6 mb-4">
                          <div className="mb-3">
                            <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                              <i className="fas fa-globe text-muted"></i>{" "}
                              {t("carousel_title_en_label")}
                            </label>
                            <input
                              type="text"
                              className="form-control form-control-lg border shadow-sm"
                              style={{
                                borderRadius: "8px",
                                fontSize: "14px",
                                borderColor: "#dee2e6",
                              }}
                              value={judulEn}
                              onChange={(e) => setJudulEn(e.target.value)}
                              required
                            />
                          </div>
                          <div className="mb-0">
                            <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                              <i className="fas fa-align-left text-muted"></i>{" "}
                              {t("carousel_description_en_label")}
                            </label>
                            <textarea
                              className="form-control border shadow-sm"
                              style={{
                                borderRadius: "8px",
                                fontSize: "14px",
                                borderColor: "#dee2e6",
                              }}
                              rows="3"
                              value={bodyEn}
                              onChange={(e) => setBodyEn(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                      </div>

                      {/* Input File & Submit */}
                      <div className="border-top pt-4 row align-items-end">
                        <div className="col-md-6 mb-3 mb-md-0">
                          <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                            <i className="fas fa-image text-muted"></i>{" "}
                            {t("input_carousel_image_label")}
                          </label>
                          <input
                            type="file"
                            className="form-control border shadow-sm"
                            style={{
                              borderRadius: "8px",
                              fontSize: "14px",
                              borderColor: "#dee2e6",
                            }}
                            onChange={handleFileChange}
                            required
                          />
                        </div>
                        <div className="col-md-6 d-flex justify-content-end">
                          <button
                            type="submit"
                            className="btn btn-lg text-white px-4 py-2.5 fw-semibold shadow-sm d-flex align-items-center gap-2"
                            style={{
                              backgroundColor: "#115258",
                              borderRadius: "8px",
                              fontSize: "14px",
                            }}
                          >
                            <i className="fas fa-save small"></i>{" "}
                            {t("add_data_button")}
                          </button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: LIST DATA TABLE */}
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

            <div className="row">
              <div className="col-12">
                <div className="card border-0 shadow-sm rounded-3 overflow-hidden">
                  <div className="card-body p-0 bg-white">
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead
                          className="table-light border-bottom text-uppercase tracking-wider"
                          style={{ fontSize: "11px", letterSpacing: "0.5px" }}
                        >
                          <tr>
                            <th
                              className="py-3 px-4 text-secondary fw-bold text-center"
                              style={{ width: "60px" }}
                            >
                              {t("table_no")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_image")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_head_id")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_body_id")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_head_en")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_body_en")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_created_at")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_updated_at")}
                            </th>
                            <th
                              className="py-3 px-4 text-center text-secondary fw-bold"
                              style={{ width: "160px" }}
                            >
                              {t("table_action")}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {imageCarouselList.length > 0 ? (
                            imageCarouselList.map((carousel, index) => (
                              <tr key={carousel.uuid} className="align-middle">
                                <td
                                  className="py-3 px-4 text-center fw-medium text-secondary"
                                  style={{ fontSize: "14px" }}
                                >
                                  {index + 1}
                                </td>
                                <td className="py-3 px-4">
                                  <div
                                    className="overflow-hidden rounded-2 shadow-sm border"
                                    style={{ width: "90px", height: "55px" }}
                                  >
                                    <img
                                      src={`http://localhost:8000/Carousel/${encodeURIComponent(carousel.image_carousel)}`}
                                      alt={`Carousel ${index + 1}`}
                                      className="w-100 h-100"
                                      style={{ objectFit: "cover" }}
                                    />
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div
                                    className="text-truncate fw-medium text-dark"
                                    style={{
                                      maxWidth: "150px",
                                      fontSize: "14px",
                                    }}
                                  >
                                    {carousel.text_carousel_id}
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div
                                    className="text-truncate text-muted"
                                    style={{
                                      maxWidth: "150px",
                                      fontSize: "13px",
                                    }}
                                  >
                                    {carousel.body_text_id}
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div
                                    className="text-truncate fw-medium text-dark"
                                    style={{
                                      maxWidth: "150px",
                                      fontSize: "14px",
                                    }}
                                  >
                                    {carousel.text_carousel_en}
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <div
                                    className="text-truncate text-muted"
                                    style={{
                                      maxWidth: "150px",
                                      fontSize: "13px",
                                    }}
                                  >
                                    {carousel.body_text_en}
                                  </div>
                                </td>
                                <td
                                  className="py-3 px-4 text-secondary"
                                  style={{ fontSize: "13px" }}
                                >
                                  {formatTanggal(carousel.created_at)}
                                </td>
                                <td
                                  className="py-3 px-4 text-secondary"
                                  style={{ fontSize: "13px" }}
                                >
                                  {formatTanggal(carousel.updated_at)}
                                </td>
                                <td className="py-3 px-4 text-center">
                                  <div className="d-flex justify-content-center gap-2">
                                    <button
                                      className="btn btn-sm btn-outline-warning d-flex align-items-center justify-content-center gap-1 px-2.5 py-1.5 shadow-sm bg-white"
                                      style={{
                                        borderRadius: "6px",
                                        fontSize: "12px",
                                      }}
                                      onClick={() => opendEditModal(carousel)}
                                      title="Edit"
                                    >
                                      <i className="fas fa-edit"></i>
                                      <span className="d-none d-xl-inline ms-1 fw-semibold text-dark">
                                        {t("edit_button")}
                                      </span>
                                    </button>
                                    <button
                                      className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center gap-1 px-2.5 py-1.5 shadow-sm bg-white"
                                      style={{
                                        borderRadius: "6px",
                                        fontSize: "12px",
                                      }}
                                      onClick={() =>
                                        deleteCarouselData(carousel.uuid)
                                      }
                                      title="Delete"
                                    >
                                      <i className="fas fa-trash-alt"></i>
                                      <span className="d-none d-xl-inline ms-1 fw-semibold text-dark">
                                        {t("delete_button")}
                                      </span>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan="9"
                                className="text-center text-muted py-5 bg-white"
                              >
                                <div className="d-flex flex-column align-items-center justify-content-center gap-3">
                                  <div
                                    className="d-flex align-items-center justify-content-center bg-light rounded-circle text-muted"
                                    style={{ width: "60px", height: "60px" }}
                                  >
                                    <i className="fas fa-images fs-3 opacity-50"></i>
                                  </div>
                                  <span className="small fw-medium text-secondary">
                                    {t("no_carousel_data")}
                                  </span>
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: MODAL EDIT */}
          {editModal && (
            <div
              className="modal show d-block fade animate__animated animate__fadeIn"
              tabIndex="-1"
              role="dialog"
              style={{
                backgroundColor: "rgba(15, 23, 42, 0.5)",
                backdropFilter: "blur(6px)",
              }}
            >
              <div
                className="modal-dialog modal-dialog-centered modal-lg"
                role="document"
              >
                <div className="modal-content border-0 shadow-lg rounded-3 overflow-hidden">
                  <form
                    onSubmit={editCarouselData}
                    encType="multipart/form-data"
                  >
                    <div className="modal-header border-bottom p-4 bg-light d-flex align-items-center justify-content-between">
                      <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                        <i className="fas fa-edit text-warning"></i>{" "}
                        {t("edit_carousel_modal_title")}
                      </h5>
                      <button
                        type="button"
                        className="btn-close"
                        aria-label="Close"
                        onClick={() => setEditModal(false)}
                      ></button>
                    </div>

                    <div className="modal-body p-4 bg-white">
                      <div className="row">
                        {/* Edit ID */}
                        <div className="col-md-6 mb-4">
                          <div className="mb-3">
                            <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                              <i className="fas fa-language text-muted"></i>{" "}
                              {t("edit_head_id_label")}
                            </label>
                            <input
                              type="text"
                              className="form-control form-control-lg border shadow-sm"
                              style={{
                                borderRadius: "8px",
                                fontSize: "14px",
                                borderColor: "#dee2e6",
                              }}
                              value={editText.text_carousel_id}
                              onChange={(e) =>
                                setEditText((prev) => ({
                                  ...prev,
                                  text_carousel_id: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div className="mb-0">
                            <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                              <i className="fas fa-align-left text-muted"></i>{" "}
                              {t("edit_body_id_label")}
                            </label>
                            <textarea
                              className="form-control border shadow-sm"
                              style={{
                                borderRadius: "8px",
                                fontSize: "14px",
                                borderColor: "#dee2e6",
                              }}
                              rows="3"
                              value={editText.body_text_id || ""}
                              onChange={(e) =>
                                setEditText((prev) => ({
                                  ...prev,
                                  body_text_id: e.target.value,
                                }))
                              }
                            ></textarea>
                          </div>
                        </div>

                        {/* Edit EN */}
                        <div className="col-md-6 mb-4">
                          <div className="mb-3">
                            <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                              <i className="fas fa-globe text-muted"></i>{" "}
                              {t("edit_head_en_label")}
                            </label>
                            <input
                              type="text"
                              className="form-control form-control-lg border shadow-sm"
                              style={{
                                borderRadius: "8px",
                                fontSize: "14px",
                                borderColor: "#dee2e6",
                              }}
                              value={editText.text_carousel_en}
                              onChange={(e) =>
                                setEditText((prev) => ({
                                  ...prev,
                                  text_carousel_en: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <div className="mb-0">
                            <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                              <i className="fas fa-align-left text-muted"></i>{" "}
                              {t("edit_body_en_label")}
                            </label>
                            <textarea
                              className="form-control border shadow-sm"
                              style={{
                                borderRadius: "8px",
                                fontSize: "14px",
                                borderColor: "#dee2e6",
                              }}
                              rows="3"
                              value={editText.body_text_en || ""}
                              onChange={(e) =>
                                setEditText((prev) => ({
                                  ...prev,
                                  body_text_en: e.target.value,
                                }))
                              }
                            ></textarea>
                          </div>
                        </div>
                      </div>

                      {/* Edit Gambar */}
                      <div className="border-top pt-3 mt-2 row align-items-center">
                        <div className="col-md-7 mb-3 mb-md-0">
                          <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                            <i className="fas fa-image text-muted"></i>{" "}
                            {t("change_image_optional_label")}
                          </label>
                          <input
                            type="file"
                            className="form-control border shadow-sm"
                            style={{
                              borderRadius: "8px",
                              fontSize: "14px",
                              borderColor: "#dee2e6",
                            }}
                            onChange={(e) => setEditImg(e.target.files[0])}
                          />
                        </div>
                        <div className="col-md-5 d-flex justify-content-md-end align-items-center">
                          {editText.image_carousel && !editImg && (
                            <div
                              className="d-flex align-items-center gap-2 bg-light p-2 rounded border"
                              style={{ maxWidth: "100%" }}
                            >
                              <div
                                className="overflow-hidden rounded"
                                style={{
                                  width: "50px",
                                  height: "35px",
                                  flexShrink: 0,
                                }}
                              >
                                <img
                                  src={`http://localhost:8000/Carousel/${encodeURIComponent(editText.image_carousel)}`}
                                  alt="Current"
                                  className="w-100 h-100"
                                  style={{ objectFit: "cover" }}
                                />
                              </div>
                              <span
                                className="text-truncate text-muted small"
                                style={{ fontSize: "11px" }}
                              >
                                {editText.image_carousel}
                              </span>
                            </div>
                          )}
                          {editImg && (
                            <span
                              className="badge bg-success-subtle text-success border border-success-subtle rounded-pill py-2 px-3 small text-truncate"
                              style={{ maxWidth: "100%" }}
                            >
                              <i className="fas fa-check-circle me-1"></i>{" "}
                              {editImg.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="modal-footer border-top p-3 bg-light d-flex justify-content-end gap-2">
                      <button
                        type="button"
                        className="btn btn-outline-secondary px-4 py-2 small fw-semibold"
                        style={{ borderRadius: "8px", fontSize: "13px" }}
                        onClick={() => setEditModal(false)}
                      >
                        {t("close_button")}
                      </button>
                      <button
                        type="submit"
                        className="btn text-white px-4 py-2 small fw-semibold shadow-sm"
                        style={{
                          backgroundColor: "#F16022",
                          borderRadius: "8px",
                          fontSize: "13px",
                        }}
                      >
                        {t("save_changes_button")}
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

export default Carousel;
