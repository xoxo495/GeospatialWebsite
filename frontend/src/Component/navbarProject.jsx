import React, { useState, useEffect, useMemo } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import CountUp from "react-countup";

function NavbarProject() {
  const { t, i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  const [weatherList, setWeatherList] = useState([]);

  const getDataWeather = async () => {
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/admin/weather");
      setWeatherList(res.data.weather || []);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getDataWeather();
  }, []);

  // Fungsi menentukan kondisi cuaca
  const getWeatherCondition = (id) => {
    if (id >= 200 && id <= 232) return t("Badai_Petir");
    if (id >= 300 && id <= 321) return t("Gerimis");
    if (id >= 500 && id <= 531) return t("Hujan");
    if (id >= 701 && id <= 781) return t("Kabut");
    if (id === 800) return t("Cerah");
    if (id === 801 || id === 802) return t("Berawan");
    if (id === 803 || id === 804) return t("Mendung");
    return t("tidak_diketahui");
  };

  // Memoized weather dengan label sesuai bahasa saat ini
  const weatherWithLabels = useMemo(() => {
    return weatherList.map((city) => ({
      ...city,
      conditionLabel: getWeatherCondition(city.weather_id),
    }));
  }, [weatherList, i18n.language]); // rerender saat bahasa berubah

  const getCityWeather = (cityName) =>
    weatherWithLabels.find((c) => c.city_name === cityName);

  return (
    <div>
      <nav
        className="navbar navbar-expand-lg navbar-dark"
        style={{ backgroundColor: "#013233" }}
      >
        {/* Menggunakan p-3 di mobile agar hemat ruang, p-lg-5 di desktop */}
        <div className="container-fluid p-3 p-lg-5">
          {/* LOGO UTAMA & BUTTON TOGGLER (Sejajar horizontal di mobile) */}
          <div className="d-flex align-items-center justify-content-between w-100 d-lg-none">
            <Link
              to="/"
              className="d-flex align-items-center gap-2"
              style={{ maxWidth: "160px" }}
            >
              <img
                src="/Image/MasmindoWhiteTxt.png"
                className="img-fluid navbar-brand m-0 h-auto"
                alt="Masmindo Logo"
              />
            </Link>

            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarNav"
              aria-controls="navbarNav"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
          </div>

          {/* STRUKTUR UNTUK LAYAR BESAR / DESKTOP (Disembunyikan di mobile) */}
          <div className="collapse navbar-collapse w-100" id="navbarNav">
            <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center justify-content-lg-between w-100 gap-4 gap-lg-0">
              {/* SISI KIRI: Kumpulan Logo (Hanya muncul di desktop) */}
              <div className="d-none d-lg-flex align-items-center gap-3">
                <div style={{ maxWidth: "180px" }}>
                  <Link to="/">
                    <img
                      src="/Image/MasmindoWhiteTxt.png"
                      className="img-fluid navbar-brand m-0 h-auto"
                      alt="Masmindo Logo"
                    />
                  </Link>
                </div>
                <div className="garis-nav"></div>
                <div style={{ maxWidth: "90px" }}>
                  <Link to="/">
                    <img
                      src="/Image/AwakMasLogo.png"
                      className="img-fluid navbar-brand m-0 h-auto"
                      alt="AwakMas Logo"
                    />
                  </Link>
                </div>
              </div>

              {/* SISI TENGAH: WIDGET CUACA */}
              <div
                className="d-flex flex-column gap-1 mt-3 mt-lg-0 ms-lg-4"
                style={{ whiteSpace: "nowrap" }}
              >
                {["Jakarta", "Luwu"].map((cityName) => {
                  const city = getCityWeather(cityName);
                  if (!city) return null;
                  return (
                    <div
                      key={cityName}
                      className="d-flex align-items-center gap-2 text-white fs-6"
                    >
                      <span>{cityName}:</span>
                      <span style={{ color: "#F16022" }}>
                        {city.conditionLabel}
                      </span>
                      <span className="text-white">
                        <CountUp end={city.temp} duration={1.5} decimals={1} />
                        °C
                      </span>
                      <span style={{ color: "#F16022" }}>
                        <CountUp
                          end={city.wind_speed}
                          duration={1.5}
                          decimals={1}
                        />{" "}
                        m/s
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* SISI KANAN: DAFTAR MENU UTAMA & TOMBOL BAHASA */}
              <ul className="navbar-nav gap-3 gap-lg-4 align-items-start align-items-lg-center ms-0 ms-lg-auto">
                <li className="nav-item">
                  <NavLink
                    to="/tentang"
                    className={({ isActive }) =>
                      "nav-link" +
                      (isActive ? " nav-hijau-actv" : " text-white")
                    }
                  >
                    <h5 className="fw-medium fs-6 mb-0">{t("about")}</h5>
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    to="/bisnis"
                    className={({ isActive }) =>
                      "nav-link" +
                      (isActive ? " nav-hijau-actv" : " text-white")
                    }
                  >
                    <h5 className="fw-medium fs-6 mb-0">{t("business")}</h5>
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    to="/ESG"
                    className={({ isActive }) =>
                      "nav-link" +
                      (isActive ? " nav-hijau-actv" : " text-white")
                    }
                  >
                    <h5 className="fw-medium fs-6 mb-0">{t("esg")}</h5>
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    to="/berita"
                    className={({ isActive }) =>
                      "nav-link" +
                      (isActive ? " nav-hijau-actv" : " text-white")
                    }
                  >
                    <h5 className="fw-medium fs-6 mb-0">{t("news")}</h5>
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    to="/karir"
                    className={({ isActive }) =>
                      "nav-link" +
                      (isActive ? " nav-hijau-actv" : " text-white")
                    }
                  >
                    <h5 className="fw-medium fs-6 mb-0">{t("career")}</h5>
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink
                    to="/peta"
                    className={({ isActive }) =>
                      "nav-link text-white" +
                      (isActive ? " nav-hijau-actv" : "")
                    }
                  >
                    <h5 className="fw-medium fs-6 mb-0">
                      {t("nav_petalokasi")}
                    </h5>
                  </NavLink>
                </li>

                {/* Pengatur Bahasa (Akan berjejer horizontal meskipun di mobile) */}
                <div className="d-flex align-items-center gap-3 pt-2 pt-lg-0 ms-lg-2">
                  <li className="nav-item">
                    <button
                      onClick={() => changeLanguage("en")}
                      className={`btn btn-link nav-link p-0 ${i18n.language === "en" ? "nav-hijau-actv fw-bold" : "text-white"}`}
                      style={{ textDecoration: "none" }}
                    >
                      EN
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      onClick={() => changeLanguage("id")}
                      className={`btn btn-link nav-link p-0 ${i18n.language === "id" ? "nav-hijau-actv fw-bold" : "text-white"}`}
                      style={{ textDecoration: "none" }}
                    >
                      ID
                    </button>
                  </li>
                </div>
              </ul>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}

export default NavbarProject;
