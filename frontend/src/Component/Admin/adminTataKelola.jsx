import React, { useEffect, useRef, useState } from "react";
import NavSide from "./navSide";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import axios from "axios";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";

function AdminTataKelola() {
  const Token = localStorage.getItem("token");
  const [tataKelolaList, setTataKelola] = useState([]);
  const [desKebijakan, setDesKebijakan] = useState("");
  const [imgTataKelola, setImgTataKelola] = useState("");
  const [filePdf, setFilePdf] = useState("");
  const [kategory, setKategory] = useState("");
  const fileInputPdf = useRef(null);
  const { t } = useTranslation();

  // modal
  const [editModal, setEditModal] = useState(false);
  const [editId, setEditid] = useState("");
  const [editDesKebijakan, setEditDesKeb] = useState({ deskripKebijakan: "" });
  const [editImgTakel, setEditImgTakel] = useState(null);
  const [editCategory, setEditCategory] = useState({ category: "" });
  const [editFilePdf, setEditPdf] = useState(null);
  const [editFileName, setEditFileName] = useState(""); // untuk tampilkan nama file PDF lama
  const [editOldImage, setEditOldImage] = useState(""); // untuk gambar lama

  const getTataKelolaData = async () => {
    // Tampilkan loading
    Swal.fire({
      title: "Memuat data...",
      text: "Harap tunggu sebentar",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin/tataKelola",
        {
          headers: {
            Authorization: `Bearer ${Token}`,
          },
        },
      );
      Swal.close();
      setTataKelola(res.data.tataKelola);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal memuat data",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  const createTataKelola = async (e) => {
    e.preventDefault();

    const file = fileInputPdf.current.files[0];
    const formData = new FormData();
    formData.append("deskripKebijakan", desKebijakan);
    formData.append("fotoSampul", imgTataKelola);
    formData.append("category", kategory);
    formData.append("pdf", file);

    try {
      // tampilkan loading sementara request berlangsung
      Swal.fire({
        title: "Menyimpan data...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      await axios.post("http://127.0.0.1:8000/api/admin/tataKelola", formData, {
        headers: {
          Authorization: `Bearer ${Token}`,
        },
      });

      // reset form
      setDesKebijakan("");
      setImgTataKelola("");
      setFilePdf("");
      setKategory("");

      // ambil ulang data
      getTataKelolaData();

      // tampilkan notifikasi sukses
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

  const handleUpdateTataKelola = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("deskripKebijakan", editDesKebijakan.deskripKebijakan);
    formData.append("category", editCategory.category);
    if (editFilePdf) formData.append("pdf", editFilePdf);
    if (editImgTakel) formData.append("fotoSampul", editImgTakel);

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
        `http://127.0.0.1:8000/api/admin/tataKelola/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${Token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data berhasil diperbarui.",
        showConfirmButton: false,
        timer: 2000,
      });

      setEditModal(false);
      getTataKelolaData();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal!",
        text: "Terjadi kesalahan saat memperbarui data.",
      });
    }
  };

  const deleteTakel = async (uuid) => {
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
        `http://127.0.0.1:8000/api/admin/tataKelola/delete/${uuid}`,
        {
          headers: {
            Authorization: `Bearer ${Token}`,
          },
        },
      );
      await getTataKelolaData(false);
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImgTataKelola(file);
  };

  const handleEditFileChange = (e) => {
    const file = e.target.files[0];
    setEditImgTakel(file);
  };

  useEffect(() => {
    getTataKelolaData();
  }, []);

  function openEditModal(data) {
    setEditid(data.uuid);
    setEditDesKeb({ deskripKebijakan: data.deskripKebijakan });
    setEditCategory({ category: data.category });
    setEditImgTakel(null);
    setEditPdf(null);
    setEditFileName(data.pdf); // untuk tampilkan nama file lama
    setEditOldImage(data.fotoSampul); // untuk tampilkan gambar lama
    setEditModal(true);
  }

  return (
    <div>
      <div className="d-flex flex-column flex-md-row">
        <NavSide />
      </div>
      <div className="container py-5">
        {/* Header Section */}
        <section className="mb-4">
          <div className="row">
            <div className="col">
              <div
                className="card border-0 shadow-sm"
                style={{ backgroundColor: "#F16022" }}
              >
                <div className="card-body p-4 text-center text-md-start">
                  <h1 className="text-white fs-3 fs-md-1 mb-0 fw-bold">
                    {t("esg_governance_title")}
                  </h1>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className="row g-4">
          {/* Form Input Section */}
          <div className="col-lg-4">
            <div
              className="card border-0 shadow-sm mb-3"
              style={{ backgroundColor: "#115258" }}
            >
              <div className="card-body p-3">
                <h5 className="text-white mb-0 fw-semibold">
                  {t("esg_governance_form_title")}
                </h5>
              </div>
            </div>

            <div className="card border-0 shadow-sm p-4">
              <form onSubmit={createTataKelola} encType="multipart/form-data">
                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary">
                    {t("esg_governance_label_deskripsi")}
                  </label>
                  <CKEditor
                    editor={ClassicEditor}
                    data={desKebijakan}
                    onChange={(event, editor) => {
                      const data = editor.getData();
                      setDesKebijakan(data);
                    }}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary">
                    {t("esg_governance_label_kategori")}
                  </label>
                  <select
                    className="form-select"
                    value={kategory}
                    onChange={(e) => setKategory(e.target.value)}
                  >
                    <option value="">
                      {t("esg_governance_kategori_select")}
                    </option>
                    <option value="kodeEtik">
                      {t("esg_governance_kategori_kodeEtik")}
                    </option>
                    <option value="kebijakanPelapor">
                      {t("esg_governance_kategori_kebijakanPelapor")}
                    </option>
                    <option value="kebijakanKeberagaman">
                      {t("esg_governance_kategori_kebijakanKeberagaman")}
                    </option>
                    <option value="antiSuap">
                      {t("esg_governance_kategori_antiSuap")}
                    </option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold text-secondary">
                    {t("esg_governance_label_pdf")}
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    ref={fileInputPdf}
                    accept=".pdf"
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label fw-semibold text-secondary">
                    {t("esg_governance_label_sampul")}
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={handleFileChange}
                    accept="image/*"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 py-2 fw-semibold"
                  style={{ backgroundColor: "#115258", borderColor: "#115258" }}
                >
                  {t("esg_governance_btn_save")}
                </button>
              </form>
            </div>
          </div>

          {/* Data Table Section */}
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm p-4">
              <h5 className="mb-3 fw-bold text-dark">
                {t("esg_governance_list_title")}
              </h5>
              <div className="table-responsive">
                <table className="table table-hover align-middle border-light">
                  <thead className="table-light text-secondary text-uppercase fs-7">
                    <tr>
                      <th scope="col" style={{ width: "5%" }}>
                        {t("esg_governance_th_no")}
                      </th>
                      <th scope="col" style={{ width: "40%" }}>
                        {t("esg_governance_th_deskripsi")}
                      </th>
                      <th scope="col" style={{ width: "20%" }}>
                        {t("esg_governance_th_kategori")}
                      </th>
                      <th scope="col" style={{ width: "15%" }}>
                        {t("esg_governance_th_berkas")}
                      </th>
                      <th scope="col" style={{ width: "10%" }}>
                        {t("esg_governance_th_sampul")}
                      </th>
                      <th
                        scope="col"
                        style={{ width: "10%" }}
                        className="text-end"
                      >
                        {t("esg_governance_th_aksi")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tataKelolaList.length > 0 ? (
                      tataKelolaList.map((data, index) => (
                        <tr key={data.uuid}>
                          <td className="fw-medium text-secondary">
                            {index + 1}
                          </td>
                          <td>
                            <div
                              className="text-muted"
                              style={{
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                                fontSize: "0.9rem",
                              }}
                            >
                              <div
                                dangerouslySetInnerHTML={{
                                  __html: data.deskripKebijakan,
                                }}
                              />
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-light text-dark border px-2 py-1.5 fw-normal">
                              {/* Memanggil teks kategori translasi secara dinamis */}
                              {t(`esg_governance_kategori_${data.category}`)}
                            </span>
                          </td>
                          <td>
                            {data.pdf ? (
                              <span
                                className="text-truncate d-inline-block text-primary"
                                style={{
                                  maxWidth: "120px",
                                  fontSize: "0.85rem",
                                }}
                              >
                                <i className="bi bi-file-earmark-pdf me-1"></i>
                                {data.pdf}
                              </span>
                            ) : (
                              <span className="text-muted fs-7">-</span>
                            )}
                          </td>
                          <td>
                            <div
                              style={{
                                width: "50px",
                                height: "50px",
                                overflow: "hidden",
                                borderRadius: "6px",
                              }}
                              className="border"
                            >
                              <img
                                src={`http://127.0.0.1:8000/TataKelola/image/${data.fotoSampul}`}
                                alt="Preview"
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            </div>
                          </td>
                          <td>
                            <div className="d-flex gap-2 justify-content-end">
                              <button
                                className="btn btn-outline-warning btn-sm"
                                onClick={() => openEditModal(data)}
                              >
                                {t("esg_governance_btn_edit")}
                              </button>
                              <button
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => deleteTakel(data.uuid)}
                              >
                                {t("esg_governance_btn_delete")}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center text-muted py-4">
                          {t("esg_governance_no_data")}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
        {/* Edit Modal Section */}
        <section>
          {editModal && (
            <div
              className="modal show fade d-block"
              tabIndex="-1"
              style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            >
              <div className="modal-dialog modal-dialog-centered modal-lg">
                <div className="modal-content border-0 shadow-lg">
                  <form
                    encType="multipart/form-data"
                    onSubmit={handleUpdateTataKelola}
                  >
                    <div className="modal-header border-bottom-0 pt-4 px-4">
                      <h5 className="modal-title fw-bold text-dark">
                        {t("esg_governance_modal_edit_title")}
                      </h5>
                      <button
                        type="button"
                        className="btn-close"
                        onClick={() => setEditModal(false)}
                      ></button>
                    </div>

                    <div className="modal-body px-4 py-2">
                      <div className="mb-3">
                        <label className="form-label fw-semibold text-secondary">
                          {t("esg_governance_label_deskripsi")}
                        </label>
                        <CKEditor
                          editor={ClassicEditor}
                          data={editDesKebijakan.deskripKebijakan}
                          onChange={(event, editor) => {
                            const data = editor.getData();
                            setEditDesKeb({ deskripKebijakan: data });
                          }}
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-semibold text-secondary">
                          {t("esg_governance_label_kategori")}
                        </label>
                        <select
                          className="form-select"
                          value={editCategory.category}
                          onChange={(e) =>
                            setEditCategory({ category: e.target.value })
                          }
                        >
                          <option value="">
                            {t("esg_governance_kategori_select")}
                          </option>
                          <option value="kodeEtik">
                            {t("esg_governance_kategori_kodeEtik")}
                          </option>
                          <option value="kebijakanPelapor">
                            {t("esg_governance_kategori_kebijakanPelapor")}
                          </option>
                          <option value="kebijakanKeberagaman">
                            {t("esg_governance_kategori_kebijakanKeberagaman")}
                          </option>
                          <option value="antiSuap">
                            {t("esg_governance_kategori_antiSuap")}
                          </option>
                        </select>
                      </div>

                      <div className="row g-3 mb-3">
                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-secondary">
                            {t("esg_governance_modal_edit_label_pdf")}
                          </label>
                          <input
                            type="file"
                            className="form-control"
                            accept=".pdf"
                            onChange={(e) => setEditPdf(e.target.files[0])}
                          />
                          {editFileName && (
                            <div
                              className="mt-2 p-2 bg-light rounded border text-truncate"
                              style={{ fontSize: "0.8rem" }}
                            >
                              <span className="text-secondary">
                                {t("esg_governance_modal_edit_current_file")}
                              </span>{" "}
                              <strong className="text-dark">
                                {editFileName}
                              </strong>
                            </div>
                          )}
                        </div>

                        <div className="col-md-6">
                          <label className="form-label fw-semibold text-secondary">
                            {t("esg_governance_modal_edit_label_sampul")}
                          </label>
                          <input
                            type="file"
                            className="form-control"
                            accept="image/*"
                            onChange={handleEditFileChange}
                          />
                        </div>
                      </div>

                      {/* Preview Images Group */}
                      <div className="row border-top pt-3 g-3 justify-content-center">
                        {!editImgTakel && editOldImage && (
                          <div className="col-auto text-center">
                            <p className="text-muted mb-1 fs-7">
                              {t("esg_governance_modal_edit_current_img")}
                            </p>
                            <img
                              src={`http://127.0.0.1:8000/TataKelola/image/${editOldImage}`}
                              alt="Gambar Lama"
                              className="img-thumbnail"
                              style={{
                                width: "140px",
                                height: "140px",
                                objectFit: "cover",
                              }}
                            />
                          </div>
                        )}

                        {editImgTakel && (
                          <div className="col-auto text-center">
                            <p className="text-success mb-1 fs-7">
                              {t("esg_governance_modal_edit_preview_img")}
                            </p>
                            <img
                              src={URL.createObjectURL(editImgTakel)}
                              alt="Preview Baru"
                              className="img-thumbnail border-success"
                              style={{
                                width: "140px",
                                height: "140px",
                                objectFit: "cover",
                              }}
                            />
                            <p
                              className="text-muted text-truncate mt-1 mb-0"
                              style={{ maxWidth: "140px", fontSize: "0.75rem" }}
                            >
                              {editImgTakel.name}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="modal-footer border-top-0 pb-4 px-4">
                      <button
                        type="button"
                        className="btn btn-light px-4"
                        onClick={() => setEditModal(false)}
                      >
                        {t("esg_governance_modal_edit_btn_cancel")}
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary px-4"
                        style={{
                          backgroundColor: "#115258",
                          borderColor: "#115258",
                        }}
                      >
                        {t("esg_governance_modal_edit_btn_save")}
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
  );
}

export default AdminTataKelola;
