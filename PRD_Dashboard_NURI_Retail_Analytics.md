# **Product Requirements Document (PRD)**

# **NURI Retail Analytics Dashboard**

# **1\. Executive Summary & Objective**

Tujuan utama dari pengembangan **NURI Retail Analytics Dashboard** adalah menyediakan platform analitik terpadu dan interaktif bagi pemangku kepentingan untuk memantau performa penjualan, tingkat profitabilitas, efisiensi logistik produk, serta pemahaman komprehensif atas segmentasi pelanggan.

Sistem memanfaatkan data transaksi dan operasional ritel historis periode **2022 hingga 2025** guna mendukung pengambilan keputusan berbasis data (*data-driven decision making*).

## **Sasaran Utama**

* Menyajikan ringkasan metrik finansial secara *real-time* dan historis.  
* Mengidentifikasi anomali, tren musiman, serta kontribusi margin per kategori dan kanal penjualan.  
* Mengklasifikasikan perilaku pelanggan menggunakan model analitik lanjutan (K-Means Clustering).

# **2\. Tech Stack (Frontend Architecture)**

Frontend dashboard dibangun menggunakan arsitektur modular berbasis komponen dengan spesifikasi berikut:

* **Core Framework:** React.js (Single Page Application dengan React Hooks & State Management)  
* **Data Visualization Libraries:**  
  * Recharts (untuk komponen bagan standar: Line Chart, Bar Chart, Donut Chart)  
  * Nivo (untuk visualisasi granular kompleks: Heatmap, Scatter Plot dengan skala logaritmik)  
* **Table Engine:** TanStack Table (React Table) untuk pengurutan (*sorting*), pemfilteran, dan paginasi data berskala besar.

# **3\. Page Structure & Components Breakdown**

Aplikasi dibagi menjadi tiga tab fungsional utama:

## **Tab 1: Performance Overview**

Tab ini berfokus pada gambaran umum performa makro bisnis ritel.

### **Komponen Utama**

* **Key Metrics Summary Cards:**  
  * *Total Sales*: Total pendapatan kotor dalam rentang waktu yang dipilih.  
  * *Total Profit*: Akumulasi margin laba bersih.  
  * *Average Margin (%):* Rasio profitabilitas rata-rata per transaksi.  
  * *Volume:* Total kuantitas unit produk yang terjual.  
* **Tren Revenue & Profit per Kuartal (Line Chart):**  
  * Visualisasi data multiline temporal yang memetakan pergerakan *Revenue* vs *Profit* berbasis kuartal (Q1–Q4) dari rentang tahun 2022 hingga 2025\.  
  * Dilengkapi penanda interaktif (*hover tooltip*) untuk detail capaian absolut.  
* **Kontribusi Regional (Horizontal Bar Chart):**  
  * Membandingkan volume atau nilai penjualan lintas wilayah geografis operasional ritel.  
  * Menampilkan peringkat wilayah kontributor tertinggi ke terendah secara otomatis.  
* **Performa Sales Channel (Donut Chart):**  
  * Rincian proporsi distribusi transaksi berdasarkan kanal penjualan (*Direct Store*, *Marketplace*, *B2B*, dan *Social Commerce*).  
  * Menampilkan nilai persentase kontribusi di tengah atau sekitar lingkaran *donut*.

## **Tab 2: Product & Inventory Analysis**

Tab ini menyediakan analisis mendalam terkait kesehatan produk, efisiensi rantai pasok, dan penanganan retur.

### **Komponen Utama**

* **Key Metrics Summary Cards:**  
  * *Top Category*: Kategori produk penyumbang pendapatan tertinggi.  
  * *Return Rate (%):* Rasio pengembalian barang terhadap total pesanan.  
  * *Avg Delivery Time:* Waktu rata-rata pengiriman produk ke konsumen (dalam hari/jam).  
* **Profit Margin per Kategori & Kuartal (Heatmap):**  
  * Matriks dua dimensi yang memetakan kategori produk pada sumbu vertikal dan kuartal waktu pada sumbu horizontal.  
  * Mengindikasikan intensitas margin keuntungan untuk mendeteksi performa kategori per musim.  
* **Analisis Retur (Stacked Bar Chart):**  
  * Visualisasi alasan retur (misal: *Defect*, *Wrong Item*, *Buyer Remorse*) yang dipecah per kategori barang.  
  * Membantu identifikasi kendala kontrol kualitas (*quality control*).  
* **Data Table Detail Produk:**  
  * Tabel data tabular interaktif yang memuat informasi SKU, Nama Produk, Kategori, Stok Tersedia, Unit Terjual, Margin, dan Status Retur.  
  * Dilengkapi fungsionalitas pengurutan (*column sorting*) pada setiap kolom header numerik maupun teks.

## **Tab 3: Customer Demographics & Behavior**

Tab ini menyajikan wawasan mengenai karakteristik audiens serta model segmentasi pelanggan tingkat lanjut.

### **Komponen Utama**

* **Key Metrics Summary Cards:**  
  * *Total Customers*: Jumlah pelanggan unik terdaftar dalam database transaksi.  
  * *Average Rating:* Skor kepuasan rata-rata dari ulasan pelanggan.  
* **Distribusi Klaster K-Means (Scatter Plot Interaktif):**  
  * Pemetaan klaster segmentasi pelanggan berbasis algoritma K-Means (\$K=4\$).  
  * Menggunakan sumbu dengan **skala logaritmik** untuk mengakomodasi sebaran data dengan variansi lebar (misal: *Annual Spend* vs *Purchase Frequency*).  
  * Dilengkapi interaktivitas *tooltip* yang memuat metadata pelanggan dan atribut klaster saat kursor diarahkan ke titik data.  
* **Komparasi Segmen vs Klaster (Stacked Column Chart):**  
  * Membandingkan segmentasi bisnis konvensional (misal: *New*, *Returning*, *VIP*, *Dormant*) terhadap 4 klaster hasil pengelompokan K-Means.  
* **Demografi Sederhana (Pie Chart Usia & Gender):**  
  * Representasi proporsi demografis pelanggan yang mencakup kelompok rentang usia (*Age Brackets*) dan klasifikasi gender.

# **4\. Ringkasan Kebutuhan Komponen Tabular**

| Tab | Nama Komponen | Tipe Visualisasi / Modul | Sumber / Agregasi Data |
| :---- | :---- | :---- | :---- |
| **Performance Overview** | KPI Cards | Metrics Card Summary | Agregasi total transaksi ritel |
| **Performance Overview** | Tren Revenue & Profit | Line Chart | Agregasi nilai finansial kuartalan |
| **Performance Overview** | Kontribusi Regional | Horizontal Bar Chart | Agregasi volume per wilayah |
| **Performance Overview** | Performa Sales Channel | Donut Chart | Distribusi proporsi per channel |
| **Product & Inventory** | Product KPI Cards | Metrics Card Summary | Logistik & transaksi inventaris |
| **Product & Inventory** | Margin per Kategori | Heatmap Matrix | Matriks kategori vs kuartal |
| **Product & Inventory** | Analisis Retur | Stacked Bar Chart | Frekuensi status klaim retur |
| **Product & Inventory** | Detail Produk | Data Table (Sortable) | Data master SKU & log stok |
| **Customer Behavior** | Customer KPI Cards | Metrics Card Summary | Basis data agregasi pelanggan |
| **Customer Behavior** | Distribusi Klaster | Scatter Plot (Log Scale) | Output K-Means (\$K=4\$) |
| **Customer Behavior** | Segmen vs Klaster | Stacked Column Chart | Cross-tabulation klaster & segmen |
| **Customer Behavior** | Demografi | Pie Chart | Distribusi atribut demografis |

