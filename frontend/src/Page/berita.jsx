import React, { useState, useEffect, useRef } from "react"; // Import useRef
import axios from "axios";
import NavbarHijau from "../Component/navbarHijau";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleArrowRight } from "@fortawesome/free-solid-svg-icons";
import Aos from "aos";
import { useTranslation } from "react-i18next";
import Footer from "./fotter";
import Swal from "sweetalert2";

function Berita() {
  const [beritaList, setBeritaList] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const { t, i18n } = useTranslation();

  const debounceTimeoutRef = useRef(null);

  useEffect(() => {
    getBeritaData();
    Aos.init({
      duration: 1000,
    });
  }, []);

  const getBeritaData = async (keyword = "") => {
    Swal.fire({
      title: "Memuat data...",
      text: "Harap tunggu sebentar",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    setMessage("");
    const trimmedKeyword = keyword.trim();
    let url = "";

    if (trimmedKeyword === "") {
      url = "http://127.0.0.1:8000/api/user/berita";
    } else {
      url = `http://127.0.0.1:8000/api/admin/berita/search_berita?q=${encodeURIComponent(trimmedKeyword)}`;
    }

    try {
      const res = await axios.get(url);
      let processedBerita = [];

      if (trimmedKeyword === "") {
        processedBerita = res.data.berita || [];
      } else {
        const resultsId = res.data.berita_id || [];
        const resultsEn = res.data.berita_en || [];
        const uniqueBeritaMap = new Map();
        resultsId.forEach((item) => uniqueBeritaMap.set(item.uuid, item));
        resultsEn.forEach((item) => uniqueBeritaMap.set(item.uuid, item));
        processedBerita = Array.from(uniqueBeritaMap.values());
      }

      setBeritaList(processedBerita);

      // ✅ Tutup Swal loading setelah data selesai
      Swal.close();

      if (processedBerita.length === 0 && trimmedKeyword !== "") {
        setMessage(t("news_no_results"));
      } else if (processedBerita.length === 0 && trimmedKeyword === "") {
        setMessage(t("data_empty"));
      } else {
        setMessage("");
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal memuat data",
        text: error.message,
      });
    }
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchKeyword(value);
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }
    debounceTimeoutRef.current = setTimeout(() => {
      getBeritaData(value);
    }, 500);
  };
  return (
    <div>
      <NavbarHijau />
      <section>
        <div className="container-fluid pt-5 mt-5">
          <div className="row pt-5 mt-5">
            <div className="col p-5">
              <h2
                className="text-uppercase fw-bold"
                style={{ color: "#115258" }}
              >
                {t("news_title")}
              </h2>
            </div>
          </div>
          <div className="row p-5">
            <div className="col-auto d-none d-sm-block">
              <div className="garis-berita"></div>
            </div>
            <div className="col-md-4">
              <ul className="list-unstyled">
                <li>
                  <a
                    href="/berita"
                    className="fs-1 text-decoration-none berita-active"
                  >
                    {t("news_in_masmindo")}
                  </a>
                </li>
                <li>
                  <a
                    href="/instagram"
                    className="fs-1 text-black text-decoration-none"
                  >
                    Instagram
                  </a>
                </li>
                <li>
                  <a
                    href="/youtube"
                    className="fs-1 text-black text-decoration-none"
                  >
                    Youtube
                  </a>
                </li>
                <li>
                  <a
                    href="/dokumentasi"
                    className="fs-1 text-black text-decoration-none"
                  >
                    {t("documentation_title")}
                  </a>
                </li>
              </ul>
            </div>
            <div className="col">
              <div>
                <div
                  className="search-container mb-4"
                  style={{ maxWidth: "340px" }}
                >
                  <div className="input-group align-items-center position-relative">
                    {/* Ikon Pencarian */}
                    <span className="search-icon position-absolute start-0 ms-3 z-3 text-muted d-flex align-items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        fill="currentColor"
                        className="bi bi-search"
                        viewBox="0 0 16 16"
                      >
                        <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                      </svg>
                    </span>

                    {/* Input Field - Tanpa rounded, menggunakan border tipis */}
                    <input
                      type="text"
                      placeholder={t("news_search_placeholder")}
                      value={searchKeyword}
                      onChange={handleSearchChange}
                      className="search-bar form-control rounded-0 py-2 ps-5 pe-5 fs-6"
                      style={{
                        border: "1px solid #dcdcdc",
                        backgroundColor: "#fff",
                        letterSpacing: "0.5px",
                      }}
                    />

                    {/* Tombol Clear */}
                    {searchKeyword && (
                      <button
                        type="button"
                        className="btn-clear position-absolute end-0 me-3 border-0 bg-transparent text-muted z-3 d-flex align-items-center"
                        onClick={() =>
                          handleSearchChange({ target: { value: "" } })
                        }
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="14"
                          height="14"
                          fill="currentColor"
                          className="bi bi-x-lg"
                          viewBox="0 0 16 16"
                        >
                          <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                {beritaList.length > 0 ? (
                  beritaList.map((berita) => (
                    <div
                      key={berita.uuid}
                      className="col d-flex justify-content-center"
                    >
                      <div
                        className="card rounded-5 overflow-hidden position-relative card-berita"
                        style={{
                          width: "100%",
                          maxWidth: "500px",
                          height: "500px",
                        }}
                      >
                        <div
                          className="img-berita"
                          style={{
                            backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(0,0,0,0.9)), url(http://127.0.0.1:8000/Berita/${encodeURIComponent(berita.image_berita)})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                            width: "100%",
                            height: "100%",
                          }}
                        ></div>

                        <div
                          className="position-absolute bottom-0 w-100 p-4"
                          style={{ color: "white" }}
                        >
                          <p className="mb-1">
                            {new Date(berita.created_at).toLocaleDateString(
                              i18n.language,
                              {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              },
                            )}
                          </p>
                          <h5 className="fw-bold mb-2">
                            {i18n.language === "id"
                              ? berita.judul_berita_id
                              : berita.judul_berita_en}
                          </h5>
                          <div className="d-flex justify-content-center">
                            <Link
                              to={`/berita/selengkapnya/${berita.uuid}`}
                              className="text-white display-5 text-decoration-none"
                            >
                              <FontAwesomeIcon icon={faCircleArrowRight} />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div
                    className="col d-flex justify-content-center align-items-center"
                    style={{ minHeight: "300px" }}
                  >
                    <p className="text-center text-muted"></p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section>
        <Footer />
      </section>
    </div>
  );
}
export default Berita;
