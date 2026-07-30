import React, { useState, useEffect } from "react";
import axios from "axios";
import NavbarHijau from "../Component/navbarHijau";
import EmbedInstagram from "../Component/Admin/embedIg";
import Aos from "aos";
import { useTranslation } from "react-i18next";
import Footer from "./fotter";
import Swal from "sweetalert2";

function Instagram() {
  const [instagaramList, setInstagramList] = useState([]);
  const { t, i18n } = useTranslation();

  const getInstagramData = async () => {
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
        "http://127.0.0.1:8000/api/user/berita/instagram",
      );
      setInstagramList(res.data.instagram);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal memuat data",
        text: error.message,
      });
    }
  };

  useEffect(() => {
    getInstagramData();
    Aos.init({
      duration: 1000,
    });
  }, []);

  return (
    <div>
      <NavbarHijau />
      <div className="container-fluid pt-5 mt-5">
        <div className="row pt-5 mt-5">
          <div className="col p-5">
            <h2 className="text-uppercase fw-bold" style={{ color: "#115258" }}>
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
                  className="fs-1 text-black text-decoration-none"
                >
                  {t("news_in_masmindo")}
                </a>
              </li>
              <li>
                <a
                  href="/instagram"
                  className="fs-1 text-decoration-none berita-active"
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
            <div className="row" data-aos="fade-down">
              {instagaramList.length > 0 ? (
                instagaramList.map((instagram) => (
                  <div className="col-auto p-3" key={instagram.id}>
                    <EmbedInstagram url={instagram.linkInstagram} />
                  </div>
                ))
              ) : (
                <p className="text-muted"></p>
              )}
            </div>
          </div>
        </div>
      </div>
      <section>
        <section>
          <Footer />
        </section>
      </section>
    </div>
  );
}
export default Instagram;
