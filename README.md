# 🗺️ Corporate Spatial Information System (Web-GIS Platform)

Sebuah platform **Web-GIS interaktif berbasis Full-Stack Web** yang mengintegrasikan data spasial wilayah operasi dengan berita/kegiatan lokasi secara *real-time*. Platform ini dirancang untuk memudahkan visualisasi data peta geospasial (GeoJSON/SHP) sekaligus memberikan informasi kontekstual terkini di setiap zona/wilayah terkait.

---

## 🚀 Fitur Utama

- **🗺️ Interactive Map Layering:** Visualisasi layer geospasial interaktif menggunakan React-Leaflet yang mendukung peta dasar (Basemap), kontur, hingga zonasi/polygon kelerengan & ketinggian.
- **📰 Location-Based News Popup:** Pop-up interaktif berbasis lokasi. Saat layer/zona pada peta diklik, sistem akan menampilkan daftar berita terkini yang relevan dengan area tersebut.
- **📊 Dynamic Attribute Table:** Menampilkan data atribut terstruktur dari fitur/objek peta yang dipilih secara langsung di bagian bawah peta.
- **🌐 Multi-Language Support (i18n):** Mendukung pergantian bahasa dinamis (Bahasa Indonesia & English) untuk judul dan deskripsi berita.
- **🎨 Dynamic Style & Color Editor:** Fleksibilitas dalam pengesetan warna layer/polygon berbasis data atribut geospasial.

---

## 🛠️ Perkakas & Teknologi (Tech Stack)

### **Frontend**
- **React.js** (Vite / CRA)
- **Leaflet & React-Leaflet** (GIS Rendering Engine)
- **Bootstrap 5 & Bootstrap Icons** (UI Styling & Responsive Layout)
- **i18next** (Internationalization Framework)
- **React Router Dom** (Client-side Routing)

### **Backend & Database**
- **Laravel** (RESTful API Framework)
- **MySQL** (Relational Database Management System)

### **GIS Data Pipeline**
- **QGIS** (Spatial Data Processing, Reclassification & GeoJSON Exporting)

---
