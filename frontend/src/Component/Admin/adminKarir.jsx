import React, { useEffect, useState } from "react";
import NavSide from "./navSide";
import { Button, Modal, Form } from "react-bootstrap";
import axios from "axios";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import { error } from "jquery";
import Swal from "sweetalert2";
import { useTranslation } from "react-i18next";

function AdminKarir() {
  const [karirList, setKarirList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentUuid, setCurrentUuid] = useState(null);
  const [formData, setFormData] = useState({
    category: "",
    posisi_id: "",
    posisi_en: "",
    lokasi_id: "",
    lokasi_en: "",
    nama_perusahaan: "",
    deadline: "",
    deskripsi_id: "",
    deskripsi_en: "",
    syarat_id: "",
    syarat_en: "",
  });

  const token = localStorage.getItem("token");
  const { t, i8n } = useTranslation();

  useEffect(() => {
    fetchKarir();
  }, []);

  const fetchKarir = async (showLoading = true) => {
    if (showLoading) {
      Swal.fire({
        title: "Loading...",
        text: "Harap tunggu sebentar",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
    }

    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/karir", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setKarirList(res.data.karir);
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal memuat data",
        text: err.response?.data?.message || err.message,
      });
    } finally {
      if (showLoading) Swal.close();
    }
  };

  // === Modal Handlers ===
  const handleShowModal = (item = null) => {
    if (item) {
      setEditMode(true);
      setCurrentUuid(item.uuid);
      setFormData({ ...item });
    } else {
      setEditMode(false);
      setFormData({
        category: "",
        posisi: "",
        lokasi: "",
        syarat: "",
        nama_perusahaan: "",
        deadline: "",
        deskripsi: "",
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => setShowModal(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // === Submit Data ===
  const handleSubmit = async () => {
    Swal.fire({
      title: "Loading...",
      text: "Harap tunggu sebentar",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      if (editMode) {
        await axios.post(
          `http://127.0.0.1:8000/api/admin/karir/${currentUuid}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } },
        );
      } else {
        await axios.post("http://127.0.0.1:8000/api/admin/karir", formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      // Tunggu data diperbarui
      await fetchKarir(false);
      Swal.close(); // Tutup loading
      handleCloseModal();

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Data karir berhasil disimpan.",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (err) {
      Swal.close();
      Swal.fire({
        icon: "error",
        title: "Gagal menyimpan data!",
        text: err.response?.data?.message || err.message,
      });
    }
  };
  // === Delete Data ===
  const handleDelete = async (uuid) => {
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
        `http://127.0.0.1:8000/api/admin/karir/delete/${uuid}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      await fetchKarir(false);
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
        text: err.response?.data?.message || err.message,
      });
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
      <div
        className="flex-grow-1 content px-3 px-md-5 pt-5 mt-md-0"
        style={{ marginLeft: "0", overflowX: "hidden" }}
      >
        <div className="container-fluid p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h3 className="text-primary">{t("kelola_karir")}</h3>
            <Button variant="success" onClick={() => handleShowModal()}>
              {t("button_tambah_karir")}
            </Button>
          </div>

          <div className="table-responsive border rounded bg-white">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light border-bottom text-secondary fw-semibold">
                <tr>
                  <th
                    scope="col"
                    className="text-center text-muted"
                    style={{ width: "60px" }}
                  >
                    #
                  </th>
                  <th scope="col">{t("career_category")}</th>
                  <th scope="col">{t("career_posisi")}</th>
                  <th scope="col">{t("career_posisi_2")}</th>
                  <th scope="col">{t("career_location")}</th>
                  <th scope="col">{t("career_location_2")}</th>
                  <th scope="col">{t("career_comp")}</th>
                  <th scope="col" className="text-center">
                    {t("career_deadline")}
                  </th>
                  <th
                    scope="col"
                    className="text-center"
                    style={{ width: "160px" }}
                  >
                    {t("career_action")}
                  </th>
                </tr>
              </thead>
              <tbody className="text-secondary">
                {karirList.length > 0 ? (
                  karirList.map((item, index) => (
                    <tr key={item.uuid || index}>
                      <td className="text-center text-muted">{index + 1}</td>
                      <td>
                        <span className="text-dark fw-medium text-capitalize">
                          {item.category}
                        </span>
                      </td>
                      <td className="text-dark fw-medium">{item.posisi_id}</td>
                      <td className="text-muted small">{item.posisi_en}</td>
                      <td>{item.lokasi_id}</td>
                      <td className="text-muted small">{item.lokasi_en}</td>
                      <td>{item.nama_perusahaan}</td>
                      <td className="text-center text-nowrap">
                        {item.deadline}
                      </td>
                      <td className="text-center">
                        <div className="d-flex justify-content-center gap-2">
                          <button
                            type="button"
                            className="btn btn-light btn-sm text-warning border-0 px-3"
                            onClick={() => handleShowModal(item)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-light btn-sm text-danger border-0 px-3"
                            onClick={() => handleDelete(item.uuid)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="9"
                      className="text-center py-4 text-muted small"
                    >
                      Tidak ada data karir tersedia.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Modal show={showModal} onHide={handleCloseModal} centered>
            <Modal.Header closeButton>
              <Modal.Title>
                {editMode ? "Edit Karir" : "Tambah Karir"}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>{t("career_desk")}</Form.Label>
                  <CKEditor
                    editor={ClassicEditor}
                    data={formData.deskripsi_id}
                    onChange={(event, editor) => {
                      const data = editor.getData();
                      setFormData((prev) => ({ ...prev, deskripsi_id: data }));
                    }}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_desk_2")}</Form.Label>
                  <CKEditor
                    editor={ClassicEditor}
                    data={formData.deskripsi_en}
                    onChange={(event, editor) => {
                      const data = editor.getData();
                      setFormData((prev) => ({ ...prev, deskripsi_en: data }));
                    }}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_syart")}</Form.Label>
                  <CKEditor
                    editor={ClassicEditor}
                    data={formData.syarat_id}
                    onChange={(event, editor) => {
                      const data = editor.getData();
                      setFormData((prev) => ({ ...prev, syarat_id: data }));
                    }}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_syart_2")}</Form.Label>
                  <CKEditor
                    editor={ClassicEditor}
                    data={formData.syarat_en}
                    onChange={(event, editor) => {
                      const data = editor.getData();
                      setFormData((prev) => ({ ...prev, syarat_en: data }));
                    }}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_category")}</Form.Label>
                  <Form.Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="">{t("pilih_cat")}</option>
                    <option value="profesional">Profesional</option>
                    <option value="magang">{t("magang")}</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_posisi")}</Form.Label>
                  <Form.Control
                    type="text"
                    name="posisi_id"
                    value={formData.posisi_id}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_posisi_2")}</Form.Label>
                  <Form.Control
                    type="text"
                    name="posisi_en"
                    value={formData.posisi_en}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_location")}</Form.Label>
                  <Form.Control
                    type="text"
                    name="lokasi_id"
                    value={formData.lokasi_id}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_location_2")}</Form.Label>
                  <Form.Control
                    type="text"
                    name="lokasi_en"
                    value={formData.lokasi_en}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_comp")}</Form.Label>
                  <Form.Control
                    type="text"
                    name="nama_perusahaan"
                    value={formData.nama_perusahaan}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>{t("career_deadline")}</Form.Label>
                  <Form.Control
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Form>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={handleCloseModal}>
                {t("button_karir_batal")}
              </Button>
              <Button variant="primary" onClick={handleSubmit}>
                {t("button_tambah_karir")}
              </Button>
            </Modal.Footer>
          </Modal>
        </div>
      </div>
    </div>
  );
}

export default AdminKarir;
