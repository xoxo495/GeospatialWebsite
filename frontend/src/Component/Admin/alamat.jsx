import React from "react";
import NavSide from "./navSide";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { useEffect, useState } from "react";
import axios from "axios";
import DOMPurify from "dompurify";
import { useTranslation } from "react-i18next";
import Swal from "sweetalert2";

function Alamat() {
  const [namaAlamat_id, setNamaAlamat_Id] = useState("");
  const [namaAlamat_en, setNamaAlamat_en] = useState("");
  const [linkAlamat, setLinkAlamat] = useState("");
  const [alamatList, setAlamatList] = useState([]);
  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();

  // modal
  const [editModal, setEditModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [editLinkAlamat, setEditLinkAlamat] = useState("");
  const [editNamaAlamat, setEditNamaAlamat] = useState({
    nama_alamat_id: "",
    nama_alamat_en: "",
  });

  const getAlamatData = async (showLoading = true) => {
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
      const res = await axios.get("http://127.0.0.1:8000/api/admin/maps", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlamatList(res.data.maps);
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

  const createAlamat = async (e) => {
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
        "http://127.0.0.1:8000/api/admin/maps",
        {
          nama_alamat_id: namaAlamat_id,
          nama_alamat_en: namaAlamat_en,
          link_alamat: linkAlamat,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setNamaAlamat_Id("");
      setNamaAlamat_en("");
      setLinkAlamat("");
      getAlamatData(false);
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

  const updateAlamat = async (e) => {
    e.preventDefault();

    try {
      // 1️⃣ Tampilkan loading awal
      Swal.fire({
        title: "Menyimpan data...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      // 2️⃣ Kirim request ke backend
      await axios.post(
        `http://127.0.0.1:8000/api/admin/maps/${editId}`,
        {
          link_alamat: editLinkAlamat,
          nama_alamat_id: editNamaAlamat.nama_alamat_id,
          nama_alamat_en: editNamaAlamat.nama_alamat_en,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      );

      // 3️⃣ Tutup modal edit terlebih dahulu
      setEditModal(false);

      // 4️⃣ Tutup loading dan tampilkan pesan sukses
      Swal.close();
      await Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data alamat berhasil diperbarui.",
        showConfirmButton: false,
        timer: 1500,
      });

      // 5️⃣ Baru ambil ulang data TANPA loading Swal (supaya tidak tumpang tindih)
      await getAlamatData(false);
    } catch (err) {
      // 6️⃣ Tampilkan error alert
      Swal.fire({
        icon: "error",
        title: "Gagal memperbarui data",
        text: err.response?.data?.message || err.message,
      });
    }
  };

  const openEditAlamatModal = (item) => {
    setEditModal(true);
    setEditId(item.uuid);
    setEditLinkAlamat(item.link_alamat);
    setEditNamaAlamat({
      nama_alamat_id: item.nama_alamat_id || "",
      nama_alamat_en: item.nama_alamat_en || "",
    });
  };

  const deleteAlamat = async (uuid) => {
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
      await axios.delete(`http://127.0.0.1:8000/api/admin/maps/${uuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      await getAlamatData(false);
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

  useEffect(() => {
    getAlamatData();
  }, []);

  return (
    <div>
      <NavSide />
      <div className="flex-grow-1 p-3 p-md-4 p-lg-5 bg-light min-vh-100">
        <div className="container p-0">
          {/* SECTION 1: MANAGE & INPUT DATA */}
          <section className="mb-5">
            {/* Header Halaman Lebih Bersih & Elegan */}
            <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom">
              <div>
                <h3 className="fw-bold text-dark m-0 animate__animated animate__fadeInLeft">
                  {t("address_page_title")}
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
                  {/* Judul Form berupa Subheader Card */}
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
                    <form onSubmit={createAlamat}>
                      <div className="mb-4">
                        <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                          <i className="fas fa-link text-muted"></i>{" "}
                          {t("input_url_label")}
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-lg border shadow-sm custom-input"
                          style={{
                            borderRadius: "8px",
                            fontSize: "14px",
                            borderColor: "#dee2e6",
                          }}
                          placeholder="https://maps.google.com/..."
                          value={linkAlamat}
                          onChange={(e) => setLinkAlamat(e.target.value)}
                        />
                      </div>

                      <div className="row">
                        <div className="col-md-6 mb-4">
                          <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                            <i className="fas fa-language text-muted"></i>{" "}
                            {t("input_address_id_label")}
                          </label>
                          <div
                            className="border rounded-2 overflow-hidden shadow-sm bg-white"
                            style={{ borderColor: "#dee2e6" }}
                          >
                            <CKEditor
                              editor={ClassicEditor}
                              data={namaAlamat_id}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                setNamaAlamat_Id(data);
                              }}
                            />
                          </div>
                        </div>

                        <div className="col-md-6 mb-4">
                          <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                            <i className="fas fa-globe text-muted"></i>{" "}
                            {t("input_address_en_label")}
                          </label>
                          <div
                            className="border rounded-2 overflow-hidden shadow-sm bg-white"
                            style={{ borderColor: "#dee2e6" }}
                          >
                            <CKEditor
                              editor={ClassicEditor}
                              data={namaAlamat_en}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                setNamaAlamat_en(data);
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-2 pt-2 border-top d-flex justify-content-end">
                        <button
                          type="submit"
                          className="btn btn-lg text-white px-4 py-2.5 fw-semibold shadow-sm d-flex align-items-center gap-2 custom-btn"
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
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_address_name_id")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_address_name_en")}
                            </th>
                            <th className="py-3 px-4 text-secondary fw-bold">
                              {t("table_address_url")}
                            </th>
                            <th
                              className="py-3 px-4 text-center text-secondary fw-bold"
                              style={{ width: "180px" }}
                            >
                              {t("table_action")}
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {alamatList.length > 0 ? (
                            alamatList.map((item) => (
                              <tr key={item.uuid} className="align-middle">
                                <td className="py-3 px-4">
                                  <div
                                    className="text-wrap text-dark fw-medium lh-base text-break"
                                    style={{
                                      maxWidth: "280px",
                                      fontSize: "14px",
                                    }}
                                    dangerouslySetInnerHTML={{
                                      __html: DOMPurify.sanitize(
                                        item.nama_alamat_id,
                                      ),
                                    }}
                                  />
                                </td>
                                <td className="py-3 px-4">
                                  <div
                                    className="text-wrap text-muted lh-base text-break"
                                    style={{
                                      maxWidth: "280px",
                                      fontSize: "14px",
                                    }}
                                    dangerouslySetInnerHTML={{
                                      __html: DOMPurify.sanitize(
                                        item.nama_alamat_en,
                                      ),
                                    }}
                                  />
                                </td>
                                <td className="py-3 px-4">
                                  <a
                                    href={item.link_alamat}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="d-inline-flex align-items-center gap-1 text-decoration-none text-primary fw-medium text-break"
                                    style={{
                                      fontSize: "13px",
                                      maxWidth: "220px",
                                    }}
                                  >
                                    <i className="fas fa-external-link-alt fa-xs text-secondary"></i>{" "}
                                    <span className="text-truncate">
                                      {item.link_alamat}
                                    </span>
                                  </a>
                                </td>
                                <td className="py-3 px-4 text-center">
                                  <div className="d-flex justify-content-center gap-2">
                                    <button
                                      className="btn btn-sm btn-outline-warning d-flex align-items-center justify-content-center gap-1 px-3 py-1.5 shadow-sm bg-white"
                                      style={{
                                        borderRadius: "6px",
                                        fontSize: "12px",
                                      }}
                                      onClick={() => openEditAlamatModal(item)}
                                      title="Edit"
                                    >
                                      <i className="fas fa-edit"></i>
                                      <span className="d-none d-md-inline ms-1 fw-semibold text-dark">
                                        {t("edit_button")}
                                      </span>
                                    </button>
                                    <button
                                      className="btn btn-sm btn-outline-danger d-flex align-items-center justify-content-center gap-1 px-3 py-1.5 shadow-sm bg-white"
                                      style={{
                                        borderRadius: "6px",
                                        fontSize: "12px",
                                      }}
                                      onClick={() => deleteAlamat(item.uuid)}
                                      title="Delete"
                                    >
                                      <i className="fas fa-trash-alt"></i>
                                      <span className="d-none d-md-inline ms-1 fw-semibold text-dark">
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
                                colSpan="4"
                                className="text-center text-muted py-5 bg-white"
                              >
                                <div className="d-flex flex-column align-items-center justify-content-center gap-3">
                                  <div
                                    className="d-flex align-items-center justify-content-center bg-light rounded-circle text-muted"
                                    style={{ width: "60px", height: "60px" }}
                                  >
                                    <i className="fas fa-folder-open fs-3 opacity-50"></i>
                                  </div>
                                  <span className="small fw-medium text-secondary">
                                    {t("no_address_data")}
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
                  <form onSubmit={updateAlamat}>
                    <div className="modal-header border-bottom p-4 bg-light d-flex align-items-center justify-content-between">
                      <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                        <i className="fas fa-edit text-warning"></i>{" "}
                        {t("edit_address_modal_title")}
                      </h5>
                      <button
                        type="button"
                        className="btn-close"
                        aria-label="Close"
                        onClick={() => setEditModal(false)}
                      ></button>
                    </div>
                    <div className="modal-body p-4 bg-white">
                      <div className="mb-4">
                        <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                          <i className="fas fa-link text-muted"></i>{" "}
                          {t("edit_url_label")}
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-lg border shadow-sm"
                          style={{
                            borderRadius: "8px",
                            fontSize: "14px",
                            borderColor: "#dee2e6",
                          }}
                          value={editLinkAlamat}
                          onChange={(e) => setEditLinkAlamat(e.target.value)}
                        />
                      </div>

                      <div className="row">
                        <div className="col-md-6 mb-4">
                          <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                            <i className="fas fa-language text-muted"></i>{" "}
                            {t("edit_address_id_label")}
                          </label>
                          <div
                            className="border rounded-2 overflow-hidden shadow-sm bg-white"
                            style={{ borderColor: "#dee2e6" }}
                          >
                            <CKEditor
                              editor={ClassicEditor}
                              data={editNamaAlamat.nama_alamat_id || ""}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                setEditNamaAlamat((prev) => ({
                                  ...prev,
                                  nama_alamat_id: data,
                                }));
                              }}
                            />
                          </div>
                        </div>

                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-bold text-dark small mb-2 d-flex align-items-center gap-2">
                            <i className="fas fa-globe text-muted"></i>{" "}
                            {t("edit_address_en_label")}
                          </label>
                          <div
                            className="border rounded-2 overflow-hidden shadow-sm bg-white"
                            style={{ borderColor: "#dee2e6" }}
                          >
                            <CKEditor
                              editor={ClassicEditor}
                              data={editNamaAlamat.nama_alamat_en || ""}
                              onChange={(event, editor) => {
                                const data = editor.getData();
                                setEditNamaAlamat((prev) => ({
                                  ...prev,
                                  nama_alamat_en: data,
                                }));
                              }}
                            />
                          </div>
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

export default Alamat;
