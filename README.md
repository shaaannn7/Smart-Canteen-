<div align="center">

# 🍔 Smart Canteen System
### *Elevating Campus Dining through Real-Time Digital Intelligence*

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-v16-black.svg?style=for-the-badge)
![MongoDB](https://img.shields.io/badge/MongoDB-Latest-green.svg?style=for-the-badge)
![Socket.io](https://img.shields.io/badge/Socket.io-Real--Time-blue.svg?style=for-the-badge)

[Explore Features](#-key-features) • [View Gallery](#-visual-experience) • [Quick Setup](#-getting-started) • [API Docs](#-architecture--backend)

</div>

---

## 📖 Introduction

The **Smart Canteen System** is a high-performance, full-stack ecosystem designed to modernize campus and office dining. By integrating real-time socket communication with a sleek, mobile-first interface, it eliminates traditional bottlenecks like long queues and order mismanagement.

> "Agility is the core of modern hospitality. Whether it's managing a busy kitchen or clearing stock via flash sales, our system puts the control back in the owner's hands."

---

## 📸 Visual Experience

### 🚀 Seamless Onboarding
A premium landing experience that sets the tone for a modern dining journey.

<div align="center">
  <img src="./screenshots/landing_page.png" width="800" alt="Landing Page" />
</div>

### 📱 Student-Centric Menu
Optimized for speed and visual appeal. Students can browse, filter, and order in seconds.

<div align="center">
  <img src="./screenshots/menu_page.png" width="800" alt="Student Menu" />
</div>

### 🖥️ Master Kitchen Control
The heart of the operation. Real-time order tracking and kitchen load balancing.

<div align="center">
  <img src="./screenshots/admin_dashboard.png" width="800" alt="Admin Dashboard" />
</div>

### ⚙️ Dynamic Inventory & Sales
Manage stock, prices, and "Flash Sales" with a single click.

<div align="center">
  <img src="./screenshots/admin_manage_menu.png" width="800" alt="Menu Management" />
</div>

---

## 🚀 Key Features

### 👨‍🎓 For Students
- **⚡ Real-Time Tracking**: Watch your order progress from prep to pickup without refreshing.
- **💸 Dynamic Flash Sales**: Instant notifications and price drops for budget-friendly dining.
- **💳 Smart Checkout**: Secure mock payment gateway with QR simulation.
- **📅 Smart Scheduling**: Order for now or schedule for later pickup.

### 🧑‍🍳 For Owners
- **🔥 Kitchen Load Balancer**: Toggle "Busy Mode" to manage student expectations during peak hours.
- **📈 Live Analytics**: Instant visibility into order volumes and revenue streams.
- **📦 Zero-Lag Inventory**: Mark items out-of-stock instantly across all student devices.
- **🖼️ Rich Media Management**: Upload and manage high-quality food imagery via the dashboard.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, Next.js 16 (Turbopack), Framer Motion, Tailwind CSS |
| **Backend** | Node.js, Express (v5.x), Socket.io |
| **Database** | MongoDB (Mongoose) |
| **Storage** | Multer (Local Image Hosting) |
| **Styling** | Modern Vanilla CSS & Tailwind |

---

## 🏗️ Architecture & Backend

### 🔌 API Reference

#### **Menu & Inventory**
- `GET /api/menu` → Fetch live menu.
- `POST /api/menu` → Create item (Multer-enabled).
- `PUT /api/menu/:id` → Update details.
- `POST /api/menu/:id/stock` → Toggle availability.
- `POST /api/menu/:id/flash-sale` → Activate dynamic pricing.

#### **Order Processing**
- `GET /api/orders` → Admin order stream.
- `POST /api/orders` → Place new order.
- `POST /api/orders/:id/status` → Update fulfillment status.

### 📡 Real-Time Protocol
We use custom **Socket.io** namespaces to handle:
- `new_order` 🔔
- `order_updated` ✅
- `menu_updated` 📦
- `flash_sale_updated` ⚡

---

## 🏁 Getting Started

### 1️⃣ Prerequisites
- **Node.js**: v18 or higher.
- **MongoDB**: Local instance running.

### 2️⃣ Quick Installation
```bash
# Clone the repo & install root dependencies
npm install

# Seed the database (Optional but recommended)
npm run seed
```

### 3️⃣ Launch the Ecosystem
Open two terminals:

**Terminal A (Backend)**
```bash
npm run dev
```

**Terminal B (Frontend)**
```bash
cd ui-system
npm run dev
```

Access the app at `http://localhost:3000`.  
Access the dashboard at `http://localhost:3000/admin`.

---

## 🗺️ System Blueprint
Below is the conceptual layout of the Smart Canteen infrastructure.

<div align="center">
  <img src="./screenshots/canteen_map.png" width="600" alt="System Map" />
</div>

---

<div align="center">
  Built with ❤️ for better campus experiences.
</div>
