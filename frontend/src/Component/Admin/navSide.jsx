import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHouse,
  faChartBar,
  faNewspaper,
  faTree,
  faMapMarkerAlt,
  faImages,
  faUserPlus,
  faMap,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

function NavSide() {
  const [showSidebar, setShowSidebar] = useState(false);
  const { t, i18n } = useTranslation();
  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
  };

  return (
    <div>
      <section>
        {/* Tombol Hamburger - Hanya muncul di mobile (d-md-none) */}
        <button
          className="btn btn-dark d-md-none m-2 position-fixed"
          onClick={() => setShowSidebar(!showSidebar)}
          style={{ zIndex: 1060, top: "10px", left: "10px" }}
        >
          ☰ {t("menu_button")}
        </button>

        {/* 📋 SIDEBAR ADMIN (Isi Menu Tetap Sama) */}
        <div
          className={`sidebar text-white p-3 ${showSidebar ? "d-block" : "d-none"} d-md-block`}
          style={{
            // JIKA MOBILE: Lebarnya penuhi layar (100vw) agar tidak nanggung & menimpa setengah-setengah
            // JIKA DESKTOP: Lebarnya tetap 250px
            width: window.innerWidth < 768 ? "100vw" : "250px",
            height: "100vh",
            position: "fixed",
            top: 0,
            left: 0,
            zIndex: 1050,
            overflowY: "auto",
            backgroundColor: "#013233",
          }}
        >
          {/* Tombol Close Khusus Mobile - Agar user bisa menutup kembali menunya */}
          <div className="d-flex justify-content-end d-md-none mb-2">
            <button
              className="btn-close btn-close-white"
              onClick={() => setShowSidebar(false)}
            ></button>
          </div>

          <div className="row justify-content-center">
            <div className="col-8">
              <img
                className="w-100 img-fluid"
                src="/Image/AwakMasLogo.png"
                alt="Logo Masmindo Gold"
              />
            </div>
          </div>

          {/* ISI NAVIGASI ASLI KAMU (Tidak ada yang diubah) */}
          <ul className="list-unstyled mt-4">
            <li>
              <NavLink
                to="/admin"
                end
                onClick={() => window.innerWidth < 768 && setShowSidebar(false)} // Otomatis tutup menu di HP setelah diklik
                className={({ isActive }) =>
                  "text-white text-decoration-none d-block py-2 px-3" +
                  (isActive ? " sidebar-active-link" : " hover-bg")
                }
              >
                <FontAwesomeIcon icon={faHouse} /> {t("dashboard")}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/alamat"
                onClick={() => window.innerWidth < 768 && setShowSidebar(false)}
                className={({ isActive }) =>
                  "text-white text-decoration-none d-block py-2 px-3" +
                  (isActive ? " sidebar-active-link" : " hover-bg")
                }
              >
                <FontAwesomeIcon icon={faMapMarkerAlt} /> {t("address")}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/karir"
                onClick={() => window.innerWidth < 768 && setShowSidebar(false)}
                className={({ isActive }) =>
                  "text-white text-decoration-none d-block py-1 px-3" +
                  (isActive ? " sidebar-active-link" : " hover-bg")
                }
              >
                <FontAwesomeIcon icon={faUserPlus} />
                {t("karir_navside")}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/carousel"
                onClick={() => window.innerWidth < 768 && setShowSidebar(false)}
                className={({ isActive }) =>
                  "text-white text-decoration-none d-block py-2 px-3" +
                  (isActive ? " sidebar-active-link" : " hover-bg")
                }
              >
                <FontAwesomeIcon icon={faChartBar} /> {t("carousel")}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/bisnis"
                onClick={() => window.innerWidth < 768 && setShowSidebar(false)}
                className={({ isActive }) =>
                  "text-white text-decoration-none d-block py-2 px-3" +
                  (isActive ? " sidebar-active-link" : " hover-bg")
                }
              >
                <FontAwesomeIcon icon={faChartBar} /> {t("business")}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/berita"
                onClick={() => window.innerWidth < 768 && setShowSidebar(false)}
                className={({ isActive }) =>
                  "text-white text-decoration-none d-block py-2 px-3" +
                  (isActive ? " sidebar-active-link" : " hover-bg")
                }
              >
                <FontAwesomeIcon icon={faNewspaper} /> {t("news")}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/admin/gis"
                onClick={() => window.innerWidth < 768 && setShowSidebar(false)}
                className={({ isActive }) =>
                  "text-white text-decoration-none d-block py-1 px-3" +
                  (isActive ? " sidebar-active-link" : " hover-bg")
                }
              >
                <FontAwesomeIcon icon={faMap} /> Peta
              </NavLink>
            </li>
            <li>
              <span className="text-white text-decoration-none d-block py-2 px-3">
                <FontAwesomeIcon icon={faTree} /> {t("esg")}
              </span>
              <ul className="list-unstyled ps-4">
                <li>
                  <NavLink
                    to="/admin/esg/lingkungan"
                    onClick={() =>
                      window.innerWidth < 768 && setShowSidebar(false)
                    }
                    className={({ isActive }) =>
                      "text-white text-decoration-none d-block py-1 px-3" +
                      (isActive ? " sidebar-active-link" : " hover-bg")
                    }
                  >
                    ▸ {t("environment_esg")}
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/admin/esg/sosial"
                    onClick={() =>
                      window.innerWidth < 768 && setShowSidebar(false)
                    }
                    className={({ isActive }) =>
                      "text-white text-decoration-none d-block py-1 px-3" +
                      (isActive ? " sidebar-active-link" : " hover-bg")
                    }
                  >
                    ▸ {t("social_esg")}
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/admin/esg/tata-kelola"
                    onClick={() =>
                      window.innerWidth < 768 && setShowSidebar(false)
                    }
                    className={({ isActive }) =>
                      "text-white text-decoration-none d-block py-1 px-3" +
                      (isActive ? " sidebar-active-link" : " hover-bg")
                    }
                  >
                    ▸ {t("governance_esg")}
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/admin/laporan_keberlanjutan"
                    onClick={() =>
                      window.innerWidth < 768 && setShowSidebar(false)
                    }
                    className={({ isActive }) =>
                      "text-white text-decoration-none d-block py-1 px-3" +
                      (isActive ? " sidebar-active-link" : " hover-bg")
                    }
                  >
                    ▸ {t("sustainability_report_sidebar")}
                  </NavLink>
                </li>
              </ul>
            </li>
            <li>
              <span className="text-white text-decoration-none d-block py-2 px-3">
                <FontAwesomeIcon icon={faImages} /> {t("media")}
              </span>
              <ul className="list-unstyled ps-4">
                <li>
                  <NavLink
                    to="/admin/instagram"
                    onClick={() =>
                      window.innerWidth < 768 && setShowSidebar(false)
                    }
                    className={({ isActive }) =>
                      "text-white text-decoration-none d-block py-1 px-3" +
                      (isActive ? " sidebar-active-link" : " hover-bg")
                    }
                  >
                    ▸ {t("instagram")}
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/admin/youtube"
                    onClick={() =>
                      window.innerWidth < 768 && setShowSidebar(false)
                    }
                    className={({ isActive }) =>
                      "text-white text-decoration-none d-block py-1 px-3" +
                      (isActive ? " sidebar-active-link" : " hover-bg")
                    }
                  >
                    ▸ {t("youtube")}
                  </NavLink>
                </li>
              </ul>
            </li>
            <li>
              <span className="text-white text-decoration-none d-block py-2 px-3">
                <FontAwesomeIcon icon={faImages} /> {t("sectionTitle")}
              </span>
              <ul className="list-unstyled ps-4">
                <li>
                  <NavLink
                    to="/admin/galeri"
                    onClick={() =>
                      window.innerWidth < 768 && setShowSidebar(false)
                    }
                    className={({ isActive }) =>
                      "text-white text-decoration-none d-block py-1 px-3" +
                      (isActive ? " sidebar-active-link" : " hover-bg")
                    }
                  >
                    ▸ {t("documentation")}
                  </NavLink>
                </li>
              </ul>
            </li>
          </ul>

          <div className="mt-auto p-3 border-top border-secondary">
            <div className="d-flex justify-content-center gap-3">
              <button
                onClick={() => changeLanguage("en")}
                className={`btn btn-sm btn-outline-light ${i18n.language === "en" ? "active" : ""}`}
              >
                EN
              </button>
              <button
                onClick={() => changeLanguage("id")}
                className={`btn btn-sm btn-outline-light ${i18n.language === "id" ? "active" : ""}`}
              >
                ID
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default NavSide;
