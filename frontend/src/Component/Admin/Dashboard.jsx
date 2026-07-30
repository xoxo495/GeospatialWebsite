import React from "react";
import NavSide from "./navSide";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBook,
  faNewspaper,
  faHashtag,
  faVideo,
  faImage,
  faMapMarkerAlt,
  faBriefcase,
  faImages,
  faSignOutAlt,
  faTree,
  faHandshake,
} from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import handleUnauthorized from "./unouthorized";
import CountUp from "react-countup";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import Swal from "sweetalert2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
);

function Dashboard() {
  const [laporanList, setLaporanList] = useState(0);
  const [beritaList, setBeritaList] = useState(0);
  const [instagramList, setInstagramList] = useState(0);
  const [youtubeList, setYoutubeList] = useState(0);
  const [lingkunganList, setLingkunganList] = useState(0);
  const [sosialList, setSosialList] = useState(0);
  const [alamatList, setAlamatList] = useState(0);
  const [bisnisList, setBisnisList] = useState(0);
  const [carouselList, setCarouselList] = useState(0);
  const [galeriList, setGaleriList] = useState(0);
  const { t } = useTranslation();
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const API_BASE_URL = "http://127.0.0.1:8000/api";

  const getDashboardData = async () => {
    Swal.fire({
      title: "Memuat data...",
      text: "Harap tunggu sebentar",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    try {
      const res = await axios.get(`${API_BASE_URL}/admin/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      Swal.close();
      setLaporanList(res.data.laporan);
      setBeritaList(res.data.berita);
      setInstagramList(res.data.instagram);
      setYoutubeList(res.data.youtube);
      setLingkunganList(res.data.lingkungan);
      setSosialList(res.data.sosial);
      setAlamatList(res.data.alamat);
      setBisnisList(res.data.bisnis);
      setCarouselList(res.data.carousel);
      setGaleriList(res.data.galeri);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal memuat data",
        text: error.response?.data?.message || error.message,
      });
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(
        `${API_BASE_URL}/admin/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      localStorage.removeItem("token");
      navigate("/Login-admin-123");
    } catch (error) {
      console.error("Logout error:", error);
      alert("Gagal logout");
    }
  };

  useEffect(() => {
    getDashboardData();
  }, []);

  // Memperbaiki pemisahan data agar pas dengan 5 label di Bar Chart
  const barChartData = {
    labels: [
      t("sustainability_report_sidebar"),
      t("news"),
      t("instagram"),
      t("youtube"),
      t("documentation"),
    ],
    datasets: [
      {
        label: t("total_items"),
        data: [laporanList, beritaList, instagramList, youtubeList, galeriList],
        backgroundColor: [
          "#F16022",
          "#115258",
          "#E1306C", // Instagram pink-red branding
          "#FF0000", // Youtube red branding
          "#056426",
        ],
        borderRadius: 6, // Membuat ujung bar grafik agak melengkung modern
        borderWidth: 0,
      },
    ],
  };

  const doughnutChartData = {
    labels: [t("environment_esg"), t("social_esg")],
    datasets: [
      {
        label: t("esg_items"),
        data: [lingkunganList, sosialList],
        backgroundColor: ["#28a745", "#17a2b8"],
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false, // Menjaga aspect ratio grafik tetap stabil di segala ukuran layar
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          boxWidth: 12,
          padding: 15,
        },
      },
    },
  };

  // Data konfigurasi tampilan card statis agar kode JSX di bawah lebih bersih dan ringkas
  const cardData = [
    {
      title: t("sustainability_report_sidebar"),
      count: laporanList,
      icon: faBook,
      color: "#F16022",
    },
    {
      title: t("news"),
      count: beritaList,
      icon: faNewspaper,
      color: "#115258",
    },
    {
      title: t("instagram"),
      count: instagramList,
      icon: faHashtag,
      color: "#E1306C",
    },
    {
      title: t("youtube"),
      count: youtubeList,
      icon: faVideo,
      color: "#FF0000",
    },
    {
      title: t("environment_esg"),
      count: lingkunganList,
      icon: faTree,
      color: "#28a745",
    },
    {
      title: t("social_esg"),
      count: sosialList,
      icon: faHandshake,
      color: "#17a2b8",
    },
    {
      title: t("address"),
      count: alamatList,
      icon: faMapMarkerAlt,
      color: "#6c757d",
    },
    {
      title: t("business"),
      count: bisnisList,
      icon: faBriefcase,
      color: "#343a40",
    },
    {
      title: t("carousel"),
      count: carouselList,
      icon: faImages,
      color: "#007bff",
    },
    {
      title: t("sectionTitle"),
      count: galeriList,
      icon: faImage,
      color: "#056426",
    },
  ];

  return (
    <div className="d-flex flex-column flex-md-row min-vh-100 bg-light">
      {/* Sidebar Container */}
      <div
        style={{
          width: window.innerWidth < 768 ? "100%" : "260px",
          flexShrink: 0,
        }}
      >
        <NavSide />
      </div>

      {/* Main Content Area */}
      <div
        className="flex-grow-1 p-3 p-md-4 p-lg-5"
        style={{ overflowX: "hidden" }}
      >
        {/* Top Header Row */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
          <div>
            <h3 className="fw-bold text-dark m-0">{t("dashboard")}</h3>
            <p className="text-muted small m-0">
              Selamat datang kembali di panel administrasi portal.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-sm btn-outline-danger d-flex align-items-center gap-2 px-3 py-2 shadow-sm"
          >
            <FontAwesomeIcon icon={faSignOutAlt} /> {t("logout")}
          </button>
        </div>

        {/* Dashboard Stats Grid */}
        <div className="row row-cols-1 row-cols-sm-2 row-cols-md-2 row-cols-lg-3 row-cols-xl-5 g-3 mb-5">
          {cardData.map((card, idx) => (
            <div className="col" key={idx}>
              <div
                className="card h-100 border-0 shadow-sm bg-white position-relative overflow-hidden"
                style={{
                  borderRadius: "12px",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  cursor: "default",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow =
                    "0 8px 15px rgba(0,0,0,0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow =
                    "0 .125rem .25rem rgba(0,0,0,0.075)";
                }}
              >
                {/* Garis aksen vertikal di sebelah kiri card */}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: "4px",
                    backgroundColor: card.color,
                  }}
                ></div>

                <div className="card-body d-flex align-items-center p-3 ps-4">
                  <div
                    className="d-flex align-items-center justify-content-center rounded-3 me-3"
                    style={{
                      width: "48px",
                      height: "48px",
                      backgroundColor: `${card.color}15`,
                      color: card.color,
                    }}
                  >
                    <FontAwesomeIcon icon={card.icon} className="fs-5" />
                  </div>
                  <div className="overflow-hidden">
                    <p
                      className="text-muted text-uppercase fw-semibold tracking-wider mb-1"
                      style={{
                        fontSize: "11px",
                        whiteSpace: "nowrap",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {card.title}
                    </p>
                    <h4 className="fw-bold m-0 text-dark">
                      <CountUp end={card.count} duration={1.5} />
                    </h4>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="row g-4 mb-4">
          <div className="col-xl-8">
            <div className="card border-0 shadow-sm p-4 bg-white rounded-3">
              <h5 className="fw-bold text-dark mb-4">
                {t("content_overview_chart")}
              </h5>
              <div style={{ height: "320px", position: "relative" }}>
                <Bar data={barChartData} options={chartOptions} />
              </div>
            </div>
          </div>
          <div className="col-xl-4">
            <div className="card border-0 shadow-sm p-4 bg-white rounded-3">
              <h5 className="fw-bold text-dark mb-4">
                {t("esg_breakdown_chart")}
              </h5>
              <div style={{ height: "320px", position: "relative" }}>
                <Doughnut data={doughnutChartData} options={chartOptions} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
