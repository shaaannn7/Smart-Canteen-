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

---

## 📸 Visual Experience

### 🚀 Modern Landing Experience
A premium, dark-themed entrance that sets the tone for a fast and fresh dining journey.

<div align="center">
  <img src="./screenshots/landing_page_v2.png" width="800" alt="Landing Page" />
</div>

### 📱 Student-First Interface
The new UI features a clean, intuitive layout with categorical filtering and real-time item cards.

<div align="center">
  <img src="./screenshots/menu_page_v2.png" width="800" alt="Student Menu" />
</div>

### 🛒 Seamless Checkout & Payments
A streamlined cart experience followed by a secure, real-time payment verification system.

<div align="center">
  <img src="./screenshots/cart_page_v2.png" width="400" alt="Cart Page" />
  <img src="./screenshots/payment_modal_v2.png" width="400" alt="Payment Modal" />
</div>

### ⚡ Real-Time Order Tracking
Students can monitor their order status through a live-updating progress tracker powered by Socket.io.

<div align="center">
  <img src="./screenshots/order_tracking_v2.png" width="800" alt="Order Tracking" />
</div>

---

## 🖥️ Kitchen Dashboard (Admin)

### 🔐 Secure Access
Dedicated admin portal for kitchen staff and canteen managers.

<div align="center">
  <img src="./screenshots/admin_login_v2.png" width="400" alt="Admin Login" />
</div>

### 📊 Live Order Management
The command center for the kitchen. staff can track, prepare, and complete orders in real-time.

<div align="center">
  <img src="./screenshots/admin_orders_v2.png" width="800" alt="Admin Orders" />
</div>

### 📦 Inventory & Dynamic Pricing
Mark items out-of-stock or trigger **Flash Sales** instantly to clear inventory before closing.

<div align="center">
  <img src="./screenshots/admin_menu_v2.png" width="800" alt="Menu Management" />
</div>

### 📈 Sales Analytics
Visual insights into total revenue, order distribution by status, and top-ordered items.

<div align="center">
  <img src="./screenshots/admin_sales_v2.png" width="800" alt="Sales Analytics" />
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

<div align="center">
  Built with ❤️ for better campus experiences.
</div>
