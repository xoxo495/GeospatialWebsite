import React, { useState, useEffect } from "react";
import NavSide from "./navSide";
import axios from "axios";
import moment from "moment";
import NoData from "../Error/NoData";
import { useTranslation } from "react-i18next";
import DOMPurify from "dompurify";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import Swal from "sweetalert2";

function Lingkungan() {
  useEffect(() => {
    getDeskripData();
  }, []);

  useEffect(() => {
    getImgLingData();
  }, []);

  const [deskripsi, setDeskripsiHalaman] = useState({
    deskripsi_halaman_id: "",
    deskripsi_halaman_en: "",
  });
  const handleUnauthorized = () => {
    window.location.href = "/Login-admin-123";
  };
  const [deskripList, setDeskripList] = useState([]);
  const [imgList, setImgList] = useState([]);
  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();
  const [editDeskripsiModal, setEditDeskripsiModal] = useState(false);
  const [editDokumentasiModal, setEditDokumentasiModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [imgLing, setImgLing] = useState("");
  const [editDeskrId, setEditDeskrId] = useState("");
  const [editDeskrEn, setEditDeskrEn] = useState("");

  const getDeskripData = async (showLoading = true) => {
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
      const desLing = await axios.get(
        "http://127.0.0.1:8000/api/admin/esg/lingkungan/deskripLingkungan/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setDeskripList(desLing.data.deskrip);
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
  const getImgLingData = async () => {
    try {
      const imgLing = await axios.get(
        "http://127.0.0.1:8000/api/admin/esg/lingkungan/imgLingkungan/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setImgList(imgLing.data.imgLing);
      getImgLingData();
    } catch (error) {
      handleUnauthorized(error);
    }
  };
  const editDokData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("image_lingkungan", imgLing);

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
        `http://127.0.0.1:8000/api/admin/esg/lingkungan/imgLingkungan/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      setImgLing(null);
      setEditDokumentasiModal(false);
      await getImgLingData(false);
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
  const opendEditModal = (dok) => {
    setEditDokumentasiModal(true);
    setEditId(dok.uuid);
  };
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImgLing(file);
  };

  const openEditModal = (deskrLing) => {
    setEditDeskripsiModal(true);
    setEditId(deskrLing.uuid);
    setEditDeskrId(deskrLing.deskripsi_halaman_id);
    setEditDeskrEn(deskrLing.deskripsi_halaman_en);
  };

  const editDeskData = async (e) => {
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
      await axios.put(
        `http://127.0.0.1:8000/api/admin/esg/lingkungan/deskripLingkungan/${editId}`,
        {
          deskripsi_halaman_id: editDeskrId,
          deskripsi_halaman_en: editDeskrEn,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setEditDeskripsiModal(false);
      await getDeskripData(false);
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

  const addDeskData = async (e) => {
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
        "http://127.0.0.1:8000/api/admin/esg/lingkungan/deskripLingkungan",
        {
          deskripsi_halaman_id: deskripsi.deskripsi_halaman_id,
          deskripsi_halaman_en: deskripsi.deskripsi_halaman_en,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setDeskripsiHalaman({
        deskripsi_halaman_id: "",
        deskripsi_halaman_en: "",
      });
      await getDeskripData(false);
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

  const addDokumentasi = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("image_lingkungan", imgLing);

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
        "http://127.0.0.1:8000/api/admin/esg/lingkungan/imgLingkungan",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setImgLing("");
      await getImgLingData();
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

  const deleteDeskripData = async (uuid) => {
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
        `http://127.0.0.1:8000/api/admin/esg/lingkungan/deskripLingkungan/${uuid}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await getDeskripData(false);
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

  const deleteDokumentasi = async (uuid) => {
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
        `http://127.0.0.1:8000/api/admin/esg/lingkungan/imgLingkungan/${uuid}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await getImgLingData(false);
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
      <div className="flex-grow-1 p-4 bg-light-subtle">
        {/* 🔹 SECTION 1: PAGE HEADER */}
        <section className="mb-4">
          <div className="container p-0">
            <div
              className="card border-0 shadow-sm rounded-4 text-white"
              style={{ backgroundColor: "#F16022" }}
            >
              <div className="card-body p-4 d-flex align-items-center">
                <div className="bg-white bg-opacity-20 p-3 rounded-3 me-3">
                  <i className="bi bi-globe-americas fs-3 text-white"></i>
                </div>
                <div>
                  <h3 className="mb-0 fw-bold tracking-wide">
                    {t("esg_environment_page_title")}
                  </h3>
                  <p className="mb-0 text-white-50 small mt-1">
                    Kelola informasi deskripsi multibahasa dan dokumentasi
                    aktivitas lingkungan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 🔹 SECTION 2: INPUT FORMS (TWO COLUMNS) */}
        <section className="mb-5">
          <div className="container p-0">
            <div className="row g-4">
              {/* Form Input Deskripsi */}
              <div className="col-lg-7">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-header bg-white border-0 pt-4 px-4 pb-0">
                    <h5 className="fw-bold mb-1" style={{ color: "#115258" }}>
                      <i className="bi bi-file-earmark-text me-2"></i>
                      {t("create_description_data_title")}
                    </h5>
                    <div className="alert alert-warning border-0 small mt-3 mb-0 d-flex align-items-center rounded-3">
                      <i className="bi bi-exclamation-triangle-fill me-2 flex-shrink-0"></i>
                      <div>
                        <strong className="text-uppercase me-1">
                          {t("notice_label")}:
                        </strong>
                        {t("single_description_entry_warning")}
                      </div>
                    </div>
                  </div>
                  <div className="card-body p-4">
                    <form onSubmit={addDeskData}>
                      <div className="mb-3">
                        <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                          {t("page_description_id_label")}
                        </label>
                        <div className="border rounded-3 overflow-hidden">
                          <CKEditor
                            editor={ClassicEditor}
                            data={deskripsi.deskripsi_halaman_id}
                            onChange={(event, editor) => {
                              const data = editor.getData();
                              setDeskripsiHalaman((prev) => ({
                                ...prev,
                                deskripsi_halaman_id: data,
                              }));
                            }}
                          />
                        </div>
                      </div>
                      <div className="mb-4">
                        <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                          {t("page_description_en_label")}
                        </label>
                        <div className="border rounded-3 overflow-hidden">
                          <CKEditor
                            editor={ClassicEditor}
                            data={deskripsi.deskripsi_halaman_en}
                            onChange={(event, editor) => {
                              const data = editor.getData();
                              setDeskripsiHalaman((prev) => ({
                                ...prev,
                                deskripsi_halaman_en: data,
                              }));
                            }}
                          />
                        </div>
                      </div>
                      <button
                        style={{ backgroundColor: "#115258" }}
                        className="btn btn-lg w-100 text-white fw-semibold shadow-sm rounded-3"
                      >
                        <i className="bi bi-plus-circle me-2"></i>
                        {t("button_add_data")}
                      </button>
                    </form>
                  </div>
                </div>
              </div>

              {/* Form Upload Dokumentasi */}
              <div className="col-lg-5">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-header bg-white border-0 pt-4 px-4 pb-0">
                    <h5 className="fw-bold mb-1" style={{ color: "#115258" }}>
                      <i className="bi bi-camera me-2"></i>
                      {t("create_documentation_data_title")}
                    </h5>
                    <p className="text-muted small mb-0 mt-2">
                      Unggah berkas gambar pendukung untuk dokumentasi kegiatan
                      lapangan.
                    </p>
                  </div>
                  <div className="card-body p-4 d-flex flex-column justify-content-between">
                    <form onSubmit={addDokumentasi} className="w-100">
                      <div className="mb-4 p-4 border border-2 border-dashed rounded-4 text-center bg-light bg-opacity-50">
                        <i className="bi bi-cloud-arrow-up display-5 text-secondary d-block mb-3"></i>
                        <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider mb-2">
                          {t("documentation_label")}
                        </label>
                        <input
                          type="file"
                          className="form-control border-2"
                          onChange={handleFileChange}
                          required
                        />
                      </div>
                      <button
                        style={{ backgroundColor: "#115258" }}
                        className="btn btn-lg w-100 text-white fw-semibold shadow-sm rounded-3 mt-auto"
                      >
                        <i className="bi bi-upload me-2"></i>
                        {t("button_add_data")}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 🔹 SECTION 3: DATA TABLES LIST */}
        <section className="mb-5">
          <div className="container p-0">
            <div className="row g-4">
              {/* Tabel Daftar Deskripsi */}
              <div className="col-12">
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-0 d-flex align-items-center justify-content-between">
                    <h5 className="fw-bold mb-0 text-dark">
                      <i
                        className="bi bi-list-columns-reverse me-2"
                        style={{ color: "#F16022" }}
                      ></i>
                      {t("page_description_data_title")}
                    </h5>
                    <span className="badge bg-light text-secondary border px-3 py-2 rounded-pill">
                      Total: {deskripList.length}
                    </span>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light text-secondary small text-uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4" style={{ width: "42%" }}>
                            {t("page_description_id_label")}
                          </th>
                          <th className="py-3 px-4" style={{ width: "42%" }}>
                            {t("page_description_en_label")}
                          </th>
                          <th
                            className="py-3 px-4 text-end"
                            style={{ width: "16%" }}
                          >
                            {t("action_label")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {deskripList.length > 0 ? (
                          deskripList.map((deskrLing) => (
                            <tr key={deskrLing.uuid}>
                              <td className="px-4 py-3">
                                <div
                                  className="text-secondary small text-break"
                                  style={{
                                    maxHeight: "4.5em",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 3,
                                    WebkitBoxOrient: "vertical",
                                  }}
                                  dangerouslySetInnerHTML={{
                                    __html: deskrLing.deskripsi_halaman_id,
                                  }}
                                />
                              </td>
                              <td className="px-4 py-3">
                                <div
                                  className="text-secondary small text-break"
                                  style={{
                                    maxHeight: "4.5em",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 3,
                                    WebkitBoxOrient: "vertical",
                                  }}
                                  dangerouslySetInnerHTML={{
                                    __html: deskrLing.deskripsi_halaman_en,
                                  }}
                                />
                              </td>
                              <td className="px-4 py-3 text-end">
                                <div className="d-inline-flex gap-2">
                                  <button
                                    onClick={() => openEditModal(deskrLing)}
                                    className="btn btn-outline-warning btn-sm px-3 rounded-2"
                                  >
                                    <i className="bi bi-pencil-square me-1"></i>
                                    {t("button_edit")}
                                  </button>
                                  <button
                                    onClick={() =>
                                      deleteDeskripData(deskrLing.uuid)
                                    }
                                    className="btn btn-outline-danger btn-sm px-3 rounded-2"
                                  >
                                    <i className="bi bi-trash3 me-1"></i>
                                    {t("button_delete")}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan="3"
                              className="text-center text-muted py-5"
                            >
                              <i className="bi bi-inbox display-6 d-block mb-2 text-black-50"></i>
                              {typeof NoData === "function" ? (
                                <NoData />
                              ) : (
                                "Tidak ada data deskripsi halaman."
                              )}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Tabel Daftar Dokumentasi */}
              <div className="col-12">
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="card-header bg-white py-3 px-4 border-0 d-flex align-items-center justify-content-between">
                    <h5 className="fw-bold mb-0 text-dark">
                      <i
                        className="bi bi-images me-2"
                        style={{ color: "#F16022" }}
                      ></i>
                      {t("activity_documentation_data_title")}
                    </h5>
                    <span className="badge bg-light text-secondary border px-3 py-2 rounded-pill">
                      Total: {imgList.length}
                    </span>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light text-secondary small text-uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4">
                            {t("documentation_label")}
                          </th>
                          <th className="py-3 px-4">{t("created_at_label")}</th>
                          <th className="py-3 px-4">{t("updated_at_label")}</th>
                          <th className="py-3 px-4 text-end">
                            {t("action_label")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {imgList.length > 0 ? (
                          imgList.map((dok) => (
                            <tr key={dok.uuid}>
                              <td className="px-4 py-3">
                                <div className="d-inline-block bg-light p-1 border rounded-3 overflow-hidden shadow-sm">
                                  <img
                                    src={`http://localhost:8000/Lingkungan/${dok.image_lingkungan}`}
                                    alt={t("documentation_alt_text")}
                                    style={{
                                      width: "90px",
                                      height: "60px",
                                      objectFit: "cover",
                                    }}
                                    className="img-fluid d-block rounded-2"
                                  />
                                </div>
                              </td>
                              <td className="px-4 py-3 text-secondary small">
                                {moment(dok.created_at).format("DD-MM-YYYY")}
                              </td>
                              <td className="px-4 py-3 text-secondary small">
                                {moment(dok.updated_at).format("DD-MM-YYYY")}
                              </td>
                              <td className="px-4 py-3 text-end">
                                <div className="d-inline-flex gap-2">
                                  <button
                                    onClick={() => opendEditModal(dok)}
                                    className="btn btn-outline-warning btn-sm px-3 rounded-2"
                                  >
                                    <i className="bi bi-pencil-square me-1"></i>
                                    {t("button_edit")}
                                  </button>
                                  <button
                                    onClick={() => deleteDokumentasi(dok.uuid)}
                                    className="btn btn-outline-danger btn-sm px-3 rounded-2"
                                  >
                                    <i className="bi bi-trash3 me-1"></i>
                                    {t("button_delete")}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan="4"
                              className="text-center text-muted py-5"
                            >
                              <i className="bi bi-images display-6 d-block mb-2 text-black-50"></i>
                              {typeof NoData === "function" ? (
                                <NoData />
                              ) : (
                                "Tidak ada data dokumentasi."
                              )}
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

        {/* 🔹 SECTION 4: MODALS MANAGEMENT */}
        {/* Edit Deskripsi Modal */}
        {editDeskripsiModal && (
          <div
            className="modal show fade d-block bg-dark bg-opacity-50"
            tabIndex="-1"
          >
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content border-0 shadow rounded-4">
                <form onSubmit={editDeskData}>
                  <div className="modal-header border-0 pt-4 px-4 pb-0">
                    <h5 className="modal-title fw-bold text-dark">
                      {t("edit_description_modal_title")}
                    </h5>
                    <button
                      type="button"
                      className="btn-close"
                      onClick={() => setEditDeskripsiModal(false)}
                    ></button>
                  </div>
                  <div className="modal-body p-4">
                    <div className="mb-3">
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                        {t("page_description_id_label")}
                      </label>
                      <div className="border rounded-3 overflow-hidden">
                        <CKEditor
                          editor={ClassicEditor}
                          data={editDeskrId || ""}
                          onChange={(event, editor) =>
                            setEditDeskrId(editor.getData())
                          }
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider">
                        {t("page_description_en_label")}
                      </label>
                      <div className="border rounded-3 overflow-hidden">
                        <CKEditor
                          editor={ClassicEditor}
                          data={editDeskrEn || ""}
                          onChange={(event, editor) =>
                            setEditDeskrEn(editor.getData())
                          }
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="btn btn-lg w-100 text-white fw-semibold shadow-sm rounded-3"
                      style={{ backgroundColor: "#F16022" }}
                    >
                      <i className="bi bi-check-circle me-2"></i>
                      {t("button_save_changes")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Edit Dokumentasi Modal */}
        {editDokumentasiModal && (
          <div
            className="modal show fade d-block bg-dark bg-opacity-50"
            tabIndex="-1"
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow rounded-4">
                <form onSubmit={editDokData}>
                  <div className="modal-header border-0 pt-4 px-4 pb-0">
                    <h5 className="modal-title fw-bold text-dark">
                      {t("edit_documentation_modal_title")}
                    </h5>
                    <button
                      type="button"
                      onClick={() => setEditDokumentasiModal(false)}
                      className="btn-close"
                    ></button>
                  </div>
                  <div className="modal-body p-4">
                    <div className="mb-4 p-4 border border-2 border-dashed rounded-4 text-center bg-light bg-opacity-50">
                      <i className="bi bi-file-earmark-image display-5 text-secondary d-block mb-3"></i>
                      <label className="form-label small fw-bold text-secondary text-uppercase tracking-wider mb-2">
                        {t("documentation_label")}
                      </label>
                      <input
                        onChange={handleFileChange}
                        type="file"
                        className="form-control border-2"
                        required
                      />
                    </div>
                    <button
                      className="btn btn-lg w-100 text-white fw-semibold shadow-sm rounded-3"
                      style={{ backgroundColor: "#115258" }}
                    >
                      <i className="bi bi-check-circle me-2"></i>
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
  );
}

export default Lingkungan;
