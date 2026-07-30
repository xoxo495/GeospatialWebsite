import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import NavSide from "./navSide";
import { useTranslation } from "react-i18next";
import Swal from "sweetalert2";

function PDF() {
  const [pdfList, setPdfList] = useState([]);
  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();

  const [tahunList, setTahunList] = useState("");
  const fileInputRef = useRef(null);
  useEffect(() => {
    getPdfData();
  }, [token]);

  const getPdfData = async (showLoading = true) => {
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
      const res = await axios.get("http://127.0.0.1:8000/api/admin/pdf/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setPdfList(res.data.pdf);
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

  const formatTanggal = (dateString) => {
    if (!dateString) return "";
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(i18n.language, options);
  };

  const downloadPdf = async (storedName, originalName) => {
    try {
      Swal.fire({
        title: "Sedang Mendownload PDF...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      const response = await axios.get(
        `http://localhost:8000/api/admin/pdf/download_pdf/${encodeURIComponent(storedName)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        },
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", originalName || storedName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "PDF berhasil didownload.",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal mendownload PDF",
        text: error.response?.data?.message || error.message,
      });
    }
  };
  const createPdfData = async (e) => {
    e.preventDefault();
    const file = fileInputRef.current.files[0];

    if (!file) {
      alert(t("please_select_pdf"));
      return;
    }

    const formData = new FormData();
    formData.append("tahun", tahunList);
    formData.append("pdf", file);

    try {
      Swal.fire({
        title: "Menyimpan data...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      await axios.post("http://127.0.0.1:8000/api/admin/pdf", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      await getPdfData(false);
      setTahunList("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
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
  const deletePdfData = async (uuid) => {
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
      await axios.delete(`http://127.0.0.1:8000/api/admin/pdf/delete/${uuid}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      await getPdfData(false);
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
    <div style={{ display: "flex" }}>
      <NavSide />
      <div className="flex-grow-1 p-4 bg-light">
        {" "}
        {/* Menambahkan bg-light tipis untuk kontras card */}
        <div className="container">
          {/* Header Title Card */}
          <div className="row mb-4">
            <div className="col">
              <div
                className="card p-4 text-white border-0 shadow-sm"
                style={{ backgroundColor: "#F16022" }}
              >
                <h3 className="m-0 fw-bold">
                  {t("sustainability_report_title")}
                </h3>
              </div>
            </div>
          </div>

          {/* Form Input Card */}
          <div className="row mb-4">
            <div className="col">
              <div className="card p-4 border-0 shadow-sm">
                <h4 className="mb-4 fw-semibold text-secondary">
                  {t("add_pdf_title")}
                </h4>
                <form onSubmit={createPdfData}>
                  <div className="mb-3">
                    <label
                      htmlFor="pdf-upload"
                      className="form-label fw-medium text-muted"
                    >
                      {t("pdf_file_label")}
                    </label>
                    <input
                      type="file"
                      id="pdf-upload"
                      className="form-control"
                      ref={fileInputRef}
                      accept=".pdf"
                      required
                    />
                  </div>
                  <div className="mb-4">
                    <label className="form-label fw-medium text-muted">
                      {t("year_label")}
                    </label>
                    <input
                      value={tahunList}
                      onChange={(e) => setTahunList(e.target.value)}
                      type="number"
                      className="form-control"
                      placeholder={t("year_placeholder")}
                      required
                      min="1900"
                      max={new Date().getFullYear() + 5}
                    />
                  </div>
                  <div>
                    <button
                      type="submit"
                      className="btn px-4 py-2 text-white shadow-sm"
                      style={{ backgroundColor: "#115258" }}
                    >
                      <i className="fas fa-plus me-2"></i>
                      {t("add_button")}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Data Table Card */}
          <div className="row mb-4">
            <div className="col">
              <div className="card p-4 border-0 shadow-sm">
                <h4 className="text-success mb-3 fw-semibold">
                  {t("data_title")}
                </h4>
                <div className="table-responsive">
                  <table className="table table-hover table-striped align-middle mt-2">
                    <thead className="table-dark">
                      <tr>
                        <th scope="col" style={{ width: "5%" }}>
                          {t("table_no")}
                        </th>
                        <th scope="col" style={{ width: "45%" }}>
                          {t("table_file_name")}
                        </th>
                        <th scope="col" style={{ width: "20%" }}>
                          {t("table_created_at")}
                        </th>
                        <th scope="col" style={{ width: "15%" }}>
                          {t("table_year")}
                        </th>
                        <th
                          scope="col"
                          style={{ width: "15%" }}
                          className="text-center"
                        >
                          {t("table_action")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {pdfList.length > 0 ? (
                        pdfList.map((pdf, index) => (
                          <tr key={pdf.uuid}>
                            <td className="fw-medium">{index + 1}</td>
                            <td style={{ maxWidth: "250px" }}>
                              <div
                                className="text-truncate"
                                title={pdf.original_name}
                              >
                                <i className="far fa-file-pdf text-danger me-2"></i>
                                {pdf.original_name}
                              </div>
                            </td>
                            <td className="text-nowrap">
                              {formatTanggal(pdf.created_at)}
                            </td>
                            <td className="text-nowrap">{pdf.tahun}</td>
                            <td>
                              <div className="d-flex justify-content-center gap-2">
                                <button
                                  onClick={() =>
                                    downloadPdf(
                                      pdf.stored_name,
                                      pdf.original_name,
                                    )
                                  }
                                  className="btn btn-sm btn-warning d-flex align-items-center gap-1 shadow-sm"
                                  title={t("download_button")}
                                >
                                  <i className="fas fa-download"></i>
                                  <span className="d-none d-md-inline">
                                    {t("download_button")}
                                  </span>
                                </button>
                                <button
                                  className="btn btn-sm btn-danger d-flex align-items-center gap-1 shadow-sm"
                                  onClick={() => deletePdfData(pdf.uuid)}
                                  title={t("delete_button")}
                                >
                                  <i className="fas fa-trash-alt"></i>
                                  <span className="d-none d-md-inline">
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
                            colSpan="5"
                            className="text-center text-muted py-4"
                          >
                            <i className="fas fa-folder-open d-block mb-2 fa-2x text-black-50"></i>
                            {t("data_empty")}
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
      </div>
    </div>
  );
}

export default PDF;
