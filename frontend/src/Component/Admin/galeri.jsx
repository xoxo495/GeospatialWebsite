import React, { useEffect, useState } from "react";
import NavSide from "./navSide";
import axios from "axios";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { useTranslation } from "react-i18next";
import Swal from "sweetalert2";

function Galeri() {
  const [deskripsi_id, set_deskripsi_id] = useState("");
  const [deskripsi_en, set_deskripsi_en] = useState("");
  const [img_galeri, set_img_galeri] = useState("");
  const [galeriList, setGaleriList] = useState([]);
  const token = localStorage.getItem("token");
  const [t, i18n] = useTranslation();

  const [editModal, setEditModal] = useState(false);
  const [editId, setEditId] = useState("");
  const [editDeskrip, setEditDeskrip] = useState({
    deskripsi_id: "",
    deskripsi_en: "",
  });
  const [edit_img_galeri, set_edit_img_galeri] = useState(null);

  const getGaleriData = async (showLoading = true) => {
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
      const res = await axios.get(
        "http://127.0.0.1:8000/api/admin/dokumentasi",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setGaleriList(res.data.galeri);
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

  const addGaleriData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("deskrip_id", deskripsi_id);
    formData.append("deskrip_en", deskripsi_en);
    formData.append("foto_galeri", img_galeri);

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
        "http://127.0.0.1:8000/api/admin/dokumentasi",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      await getGaleriData(false);
      set_deskripsi_en("");
      set_deskripsi_id("");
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

  const editGaleriData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("deskrip_id", editDeskrip.deskripsi_id);
    formData.append("deskrip_en", editDeskrip.deskripsi_en);
    if (edit_img_galeri) {
      formData.append("foto_galeri", edit_img_galeri);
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
        `http://127.0.0.1:8000/api/admin/dokumentasi/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      set_edit_img_galeri(null);
      setEditDeskrip({ deskripsi_id: "", deskripsi_en: "" });
      setEditModal(false);
      await getGaleriData(false);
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

  const opendEditModal = (gal) => {
    setEditModal(true);
    setEditId(gal.uuid);
    set_edit_img_galeri(null);
    setEditDeskrip({
      deskripsi_id: gal.deskrip_id || "",
      deskripsi_en: gal.deskrip_en || "",
    });
  };

  const deleteGaleri = async (uuid) => {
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
        `http://127.0.0.1:8000/api/admin/dokumentasi/delete/${uuid}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      await getGaleriData(false);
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
    set_img_galeri(file);
  };

  useState(() => {
    getGaleriData();
  }, []);

  return (
    <div>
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
                  <h3 className="m-0 fw-bold">{t("sectionTitle")}</h3>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Info Banner Card */}
        <section className="mb-4">
          <div className="container p-0">
            <div className="row">
              <div className="col">
                <div
                  className="card p-4 border-0 shadow-sm text-white"
                  style={{ backgroundColor: "#115258" }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <i className="fas fa-info-circle fa-lg"></i>
                    <p className="m-0 p-0 fw-medium">{t("maxLengthInfo")}</p>
                  </div>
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
                  <h4 className="text-secondary mb-4 fw-semibold">
                    {t("createDataTitle")}
                  </h4>
                  <form onSubmit={addGaleriData} encType="multipart/form-data">
                    {/* Editor Deskripsi ID */}
                    <div className="mb-4">
                      <label className="form-label fw-medium text-muted">
                        {t("descFotoIdLabel")}
                      </label>
                      <div className="custom-editor border rounded">
                        <CKEditor
                          editor={ClassicEditor}
                          data={deskripsi_id}
                          onChange={(event, editor) => {
                            const data = editor.getData();
                            set_deskripsi_id(data);
                          }}
                          required
                        />
                      </div>
                    </div>

                    {/* Editor Deskripsi EN */}
                    <div className="mb-4">
                      <label className="form-label fw-medium text-muted">
                        {t("descFotoEnLabel")}
                      </label>
                      <div className="custom-editor border rounded">
                        <CKEditor
                          editor={ClassicEditor}
                          data={deskripsi_en}
                          onChange={(event, editor) => {
                            const data = editor.getData();
                            set_deskripsi_en(data);
                          }}
                          required
                        />
                      </div>
                    </div>

                    {/* Upload File */}
                    <div className="mb-4">
                      <label className="form-label fw-medium text-muted">
                        {t("uploadFotoLabel")}
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        onChange={handleFileChange}
                        required
                      />
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="btn text-white px-4 py-2 shadow-sm"
                      style={{ backgroundColor: "#115258" }}
                    >
                      <i className="fas fa-plus me-2"></i>
                      {t("addDataButton")}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Data Table Card */}
        <section className="mb-4">
          <div className="container p-0">
            <div className="row">
              <div className="col">
                <div className="card p-4 border-0 shadow-sm">
                  <h4 className="text-secondary mb-4 fw-semibold">
                    {t("tableDataTitle")}
                  </h4>

                  <div className="table-responsive rounded border">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th className="py-3 px-3" style={{ width: "60px" }}>
                            {t("tableHeaderNo")}
                          </th>
                          <th className="py-3">{t("tableHeaderDescId")}</th>
                          <th className="py-3">{t("tableHeaderDescEn")}</th>
                          <th
                            className="py-3 text-center"
                            style={{ width: "120px" }}
                          >
                            {t("tableHeaderFoto")}
                          </th>
                          <th
                            className="py-3 text-center"
                            style={{ width: "160px" }}
                          >
                            {t("tableHeaderAksi")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {galeriList.length > 0 ? (
                          galeriList.map((gal, index) => (
                            <tr key={gal.uuid}>
                              <td className="px-3 fw-medium text-muted">
                                {index + 1}
                              </td>
                              <td style={{ maxWidth: "250px" }}>
                                <div
                                  className="text-truncate text-muted"
                                  dangerouslySetInnerHTML={{
                                    __html: gal.deskrip_id,
                                  }}
                                />
                              </td>
                              <td style={{ maxWidth: "250px" }}>
                                <div
                                  className="text-truncate text-muted"
                                  dangerouslySetInnerHTML={{
                                    __html: gal.deskrip_en,
                                  }}
                                />
                              </td>
                              <td className="text-center">
                                <div
                                  className="d-inline-block border rounded overflow-hidden shadow-sm bg-light"
                                  style={{ width: "80px", height: "55px" }}
                                >
                                  <img
                                    src={`http://localhost:8000/Galeri/${encodeURIComponent(gal.foto_galeri)}`}
                                    alt={`Galeri ${gal.deskrip_id}`}
                                    style={{
                                      width: "100%",
                                      height: "100%",
                                      objectFit: "cover",
                                    }}
                                  />
                                </div>
                              </td>
                              <td>
                                <div className="d-flex justify-content-center gap-2">
                                  <button
                                    className="btn btn-sm btn-warning px-3 d-flex align-items-center gap-1 shadow-sm"
                                    onClick={() => opendEditModal(gal)}
                                  >
                                    <i className="fas fa-edit"></i>
                                    <span className="d-none d-md-inline">
                                      {t("tableActionEdit")}
                                    </span>
                                  </button>
                                  <button
                                    className="btn btn-sm btn-danger px-3 d-flex align-items-center gap-1 shadow-sm"
                                    onClick={() => deleteGaleri(gal.uuid)}
                                  >
                                    <i className="fas fa-trash-alt"></i>
                                    <span className="d-none d-md-inline">
                                      {t("tableActionDelete")}
                                    </span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan="5"
                              className="text-center text-muted py-5"
                            >
                              <i className="fas fa-images fa-2x mb-2 text-black-50 d-block"></i>
                              <span>{t("noDataMessage")}</span>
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

        {/* Edit Modal */}
        {editModal && (
          <div
            className="modal show fade d-block"
            tabIndex="-1"
            style={{
              backgroundColor: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(4px)",
            }}
          >
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg">
                <form onSubmit={editGaleriData}>
                  <div className="modal-header border-0 pb-0">
                    <h5 className="modal-title fw-bold text-secondary">
                      {t("editModalTitle")}
                    </h5>
                    <button
                      type="button"
                      onClick={() => setEditModal(false)}
                      className="btn-close"
                    ></button>
                  </div>
                  <div className="modal-body py-4">
                    {/* Edit Deskripsi ID */}
                    <div className="mb-4">
                      <label className="form-label fw-medium text-muted">
                        {t("editDescIdLabel")}
                      </label>
                      <div className="border rounded">
                        <CKEditor
                          editor={ClassicEditor}
                          data={editDeskrip.deskripsi_id || ""}
                          onChange={(event, editor) => {
                            const data = editor.getData();
                            setEditDeskrip((prev) => ({
                              ...prev,
                              deskripsi_id: data,
                            }));
                          }}
                        />
                      </div>
                    </div>

                    {/* Edit Deskripsi EN */}
                    <div className="mb-4">
                      <label className="form-label fw-medium text-muted">
                        {t("editDescEnLabel")}
                      </label>
                      <div className="border rounded">
                        <CKEditor
                          editor={ClassicEditor}
                          data={editDeskrip.deskripsi_en || ""}
                          onChange={(event, editor) => {
                            const data = editor.getData();
                            setEditDeskrip((prev) => ({
                              ...prev,
                              deskripsi_en: data,
                            }));
                          }}
                        />
                      </div>
                    </div>

                    {/* Edit File Upload */}
                    <div className="mb-2">
                      <label className="form-label fw-medium text-muted">
                        {t("uploadNewFotoOptional")}
                      </label>
                      <input
                        type="file"
                        className="form-control"
                        onChange={(e) => set_edit_img_galeri(e.target.files[0])}
                      />
                    </div>
                  </div>
                  <div className="modal-footer border-0 pt-0">
                    <button
                      type="button"
                      className="btn btn-light px-3"
                      onClick={() => setEditModal(false)}
                    >
                      {t("close_button") || "Close"}
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary px-4 shadow-sm"
                    >
                      {t("saveChangesButton")}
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

export default Galeri;
