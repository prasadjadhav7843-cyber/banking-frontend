# Banking System – Frontend

A modern and responsive Banking System frontend built using **React.js**. This application provides users with a simple interface to manage their bank accounts, view balances, transfer money, and track transaction history.

This project is the frontend of my Banking System, which uses a Java Spring Boot microservices-based backend.

## 🚀 Features

- **User Registration:** Create a new account.
- **User Login:** Secure login with JWT-based authentication.
- **Dashboard:** View account information and available balance.
- **Account Management:** Access your banking account details.
- **Send Money:** Transfer money between bank accounts.
- **Transaction History:** View previous transactions.
- **Search Transactions:** Search and filter transaction records.
- **Protected Routes:** Restrict dashboard access to authenticated users.
- **API Integration:** Communicate with backend microservices through the API Gateway.
- **Responsive UI:** User-friendly interface for different screen sizes.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend library |
| JavaScript | Application logic |
| Tailwind CSS | Styling |
| Vite | Development and build tool |
| React Router | Client-side routing |
| Axios | HTTP requests |
| Lucide React | Icons |
| Spring Boot | Backend integration |
| JWT | Authentication |

## 📂 Project Structure

```text
banking-frontend/
│
├── public/
│
├── src/
│   ├── api/
│   │   ├── axios.js
│   │   └── authService.js
│   │
│   ├── components/
│   │   └── auth/
│   │
│   ├── context/
│   │   └── AuthContext.jsx
│   │
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── Dashboard.jsx
│   │   └── TransactionHistory.jsx
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .gitignore
├── package.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/prasadjadhav7843-cyber/banking-frontend.git
```

### 2. Navigate to the project directory

```bash
cd banking-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL shown in your terminal, usually:

```text
http://localhost:5173
```

## 🔗 Backend Integration

The frontend communicates with the Banking System backend through Spring Cloud API Gateway.

**Backend API Gateway:**

```text
http://localhost:8080
```

The frontend uses Axios for API communication and JWT authentication for protected requests.

Backend Repository:  
https://github.com/prasadjadhav7843-cyber/banking-system

## 🔐 Security

- JWT-based authentication.
- Protected frontend routes.
- API requests handled through the API Gateway.
- Environment variables used for configurable settings.
- No sensitive credentials should be committed to GitHub.

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

- Building React components.
- Managing application state using Context API.
- Implementing protected routes.
- Integrating REST APIs using Axios.
- Handling JWT authentication.
- Connecting a React frontend with Spring Boot microservices.
- Building a complete banking application interface.

## 👨‍💻 Author

**Prasad Jadhav**

MCA Student | Aspiring Java Backend & Full Stack Developer

- GitHub: https://github.com/prasadjadhav7843-cyber
- LinkedIn: https://www.linkedin.com/in/prasad-jadhav-252068297/

---

⭐ If you find this project interesting, feel free to explore the repository!