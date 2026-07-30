import React, { useState, useEffect } from "react";
import NavSide from "./navSide";
import axios from "axios";
import moment from "moment";
import NoData from "../Error/NoData";
import handleUnauthorized from "./unouthorized";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";

function Sosial() {
  const [sosialList, setSosialList] = useState([]);
  const [imageSosial, setImageSosial] = useState("");
  const [kategori, setKategori] = useState("");
  const token = localStorage.getItem("token");
  const [editSosialModal, setEditSosialModal] = useState(false);
  const [editId, setEditid] = useState("");
  const [editImg, setEditImg] = useState(null);
  const [editKategori, setEditKategori] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    getSosialData();
  }, []);

  const getSosialData = async (showLoading = true) => {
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
        "http://127.0.0.1:8000/api/admin/esg/sosial",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setSosialList(response.data.sosial);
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

  const createSosialData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("imageSosial", imageSosial);
    formData.append("category", kategori);

    try {
      Swal.fire({
        title: "Menyimpan data...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      await axios.post("http://127.0.0.1:8000/api/admin/esg/sosial", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setImageSosial("");
      setKategori("");
      await getSosialData(false);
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

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setImageSosial(file);
  };

  const editSosialData = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("category", editKategori);
    if (editImg) {
      formData.append("imageSosial", editImg);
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
        `http://127.0.0.1:8000/api/admin/esg/sosial/${editId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-type": "multipart/form-data",
          },
        },
      );
      setEditImg(null);
      setEditKategori("");
      openEditSosialModal(false);
      await getSosialData(false);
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

  const openEditSosialModal = (sosial) => {
    setEditSosialModal(true);
    setEditid(sosial.uuid);
  };

  const deleteSosialData = async (uuid) => {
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
      await axios.delete(`http://127.0.0.1:8000/api/admin/esg/sosial/${uuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      await getSosialData(false);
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
      <div className="flex-grow-1 p-3">
        {/* Header Page */}
        <section className="mb-4">
          <div className="container">
            <div className="row">
              <div className="col">
                <div
                  className="card text-white p-3 shadow-sm border-0"
                  style={{ backgroundColor: "#F16022" }}
                >
                  <h3 className="m-0 fw-bold">{t("esg_sosial_head")}</h3>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Form Create Data */}
        <section className="mb-4">
          <div className="container">
            <div className="row">
              <div className="col">
                <div className="card p-4 shadow-sm border-0">
                  <div className="mb-3 pb-2 border-bottom">
                    <h4 className="text-success fw-semibold m-0">
                      {t("esg_sosial_create_desk")}
                    </h4>
                  </div>
                  <form onSubmit={createSosialData}>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-medium">Kategori</label>
                        <select
                          className="form-select"
                          value={kategori}
                          onChange={(e) => setKategori(e.target.value)}
                        >
                          <option value="">{t("esg_sosial_kategori")}</option>
                          <option value="pengembanganMasyarakat">
                            {t("esg_sosial_kategori_pengembanganMasyarakat")}
                          </option>
                          <option value="pendidikan">
                            {t("esg_sosial_kategori_pendidikan")}
                          </option>
                          <option value="kesehatan">
                            {t("esg_sosial_kategori_kesehatan")}
                          </option>
                          <option value="infrastruktur">
                            {t("esg_sosial_kategori_infrastruktur")}
                          </option>
                          <option value="pemberdayaan">
                            {t("esg_sosial_kategori_pemberdayaan")}
                          </option>
                        </select>
                      </div>
                      <div className="col-md-6 mb-3">
                        <label className="form-label fw-medium">
                          {t("esg_sosial_label_dokumentasi")}
                        </label>
                        <input
                          type="file"
                          className="form-control"
                          onChange={handleFileChange}
                        />
                      </div>
                    </div>
                    <div className="d-flex justify-content-end">
                      <button
                        className="btn px-4 text-white"
                        style={{ backgroundColor: "#115258" }}
                      >
                        <i className="fas fa-plus me-2"></i>
                        {t("esg_sosial_btn_add")}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Table Data */}
        <section className="mb-4">
          <div className="container">
            <div className="row">
              <div className="col">
                <div className="card p-4 shadow-sm border-0">
                  <div className="mb-3 pb-2 border-bottom">
                    <h4 className="text-secondary fw-semibold m-0">
                      {t("esg_sosial_title_data")}
                    </h4>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-hover align-middle">
                      <thead className="table-light text-secondary">
                        <tr>
                          <th style={{ width: "50px" }}>
                            {t("esg_sosial_th_no")}
                          </th>
                          <th
                            style={{ width: "120px" }}
                            className="text-center"
                          >
                            {t("esg_sosial_th_dokumentasi")}
                          </th>
                          <th>{t("esg_sosial_th_kategori")}</th>
                          <th>{t("esg_sosial_th_dibuat")}</th>
                          <th>{t("esg_sosial_th_diubah")}</th>
                          <th
                            style={{ width: "150px" }}
                            className="text-center"
                          >
                            {t("esg_sosial_th_aksi")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {sosialList.length > 0 ? (
                          sosialList.map((sosial, index) => (
                            <tr key={sosial.uuid}>
                              <td>{index + 1}</td>
                              <td className="text-center">
                                <img
                                  src={`http://localhost:8000/Sosial/${encodeURIComponent(sosial.imageSosial)}`}
                                  alt={`Dokumentasi kategori ${sosial.category}`}
                                  style={{
                                    width: "80px",
                                    height: "55px",
                                    objectFit: "cover",
                                    borderRadius: "6px",
                                  }}
                                  className="img-fluid border shadow-sm"
                                />
                              </td>
                              <td className="text-nowrap fw-medium">
                                {/* Memanggil translasi kategori secara dinamis berdasarkan nilai string dari backend */}
                                {t(`esg_sosial_kategori_${sosial.category}`)}
                              </td>
                              <td className="text-nowrap fs-7 text-muted">
                                {moment(sosial.created_at).format("DD-MM-YYYY")}
                              </td>
                              <td className="text-nowrap fs-7 text-muted">
                                {moment(sosial.updated_at).format("DD-MM-YYYY")}
                              </td>
                              <td>
                                <div className="d-flex justify-content-center gap-2">
                                  <button
                                    className="btn btn-outline-warning btn-sm d-flex align-items-center justify-content-center gap-1 px-3"
                                    onClick={() => openEditSosialModal(sosial)}
                                    title={t("esg_sosial_btn_edit")}
                                  >
                                    <i className="fas fa-edit"></i>
                                    <span className="d-none d-md-inline">
                                      {t("esg_sosial_btn_edit")}
                                    </span>
                                  </button>
                                  <button
                                    className="btn btn-outline-danger btn-sm d-flex align-items-center justify-content-center gap-1 px-3"
                                    onClick={() =>
                                      deleteSosialData(sosial.uuid)
                                    }
                                    title={t("esg_sosial_btn_delete")}
                                  >
                                    <i className="fas fa-trash"></i>
                                    <span className="d-none d-md-inline">
                                      {t("esg_sosial_btn_delete")}
                                    </span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan="6"
                              className="text-center text-muted py-4"
                            >
                              {typeof NoData === "function" ? (
                                <NoData />
                              ) : (
                                t("esg_sosial_no_data")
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

        {/* Modal Edit Data */}
        <section>
          {editSosialModal && (
            <>
              <div
                className="modal show fade d-block"
                tabIndex="-1"
                style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
              >
                <div className="modal-dialog modal-dialog-centered">
                  <div className="modal-content border-0 shadow-lg">
                    <form onSubmit={editSosialData}>
                      <div className="modal-header bg-light">
                        <h5 className="modal-title fw-semibold text-dark">
                          {t("esg_sosial_modal_edit_title")}
                        </h5>
                        <button
                          type="button"
                          onClick={() => setEditSosialModal(false)}
                          className="btn-close"
                        ></button>
                      </div>
                      <div className="modal-body p-4">
                        <div className="mb-3">
                          <label className="form-label fw-medium">
                            {t("esg_sosial_th_kategori")}
                          </label>
                          <select
                            className="form-select"
                            value={editKategori}
                            onChange={(e) => setEditKategori(e.target.value)}
                          >
                            <option value="">{t("esg_sosial_kategori")}</option>
                            <option value="pengembanganMasyarakat">
                              {t("esg_sosial_kategori_pengembanganMasyarakat")}
                            </option>
                            <option value="pendidikan">
                              {t("esg_sosial_kategori_pendidikan")}
                            </option>
                            <option value="kesehatan">
                              {t("esg_sosial_kategori_kesehatan")}
                            </option>
                            <option value="infrastruktur">
                              {t("esg_sosial_kategori_infrastruktur")}
                            </option>
                            <option value="pemberdayaan">
                              {t("esg_sosial_kategori_pemberdayaan")}
                            </option>
                          </select>
                        </div>
                        <div className="mb-3">
                          <label className="form-label fw-medium">
                            {t("esg_sosial_modal_edit_label_doc")}
                          </label>
                          <input
                            type="file"
                            onChange={(e) => setEditImg(e.target.files[0])}
                            className="form-control"
                          />
                        </div>
                      </div>
                      <div className="modal-footer bg-light border-top-0 d-flex justify-content-end gap-2">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm px-3"
                          onClick={() => setEditSosialModal(false)}
                        >
                          {t("esg_sosial_modal_edit_btn_cancel")}
                        </button>
                        <button
                          type="submit"
                          className="btn btn-warning btn-sm px-3 text-dark fw-medium"
                        >
                          {t("esg_sosial_modal_edit_btn_save")}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
export default Sosial;
