// // src/App.js
// import React from "react";
// import { Routes, Route, Navigate } from "react-router-dom";
// import Navbar from "./components/Navbar";
// import AuthPage from "./pages/AuthPage";
// import Dashboard from "./pages/Dashboard";
// import ProtectedRoute from "./components/ProtectedRoute";
// import SingleDocDashboard from "./pages/SingleDocDashboard";
// import CompareDashboard from "./pages/CompareDashboard";

// function App() {
//   return (
//     <div className="app-root">
//       <Navbar />
//       <main className="app-main">
//         <Routes>
//           <Route path="/" element={<AuthPage />} />

//           <Route
//             path="/dashboard"
//             element={
//               <ProtectedRoute>
//                 <Dashboard />
//               </ProtectedRoute>
//             }
//           />
// {/* Single document analysis */}
//           <Route
//             path="/dashboard/single"
//             element={
//               <ProtectedRoute>
//                 <SingleDocDashboard />
//               </ProtectedRoute>
//             }
//           />

//           {/* Gold vs Tampered comparison */}
//           <Route
//             path="/dashboard/compare"
//             element={
//               <ProtectedRoute>
//                 <CompareDashboard />
//               </ProtectedRoute>
//             }
//           />

//           {/* Fallback */}
//           <Route path="*" element={<Navigate to="/" />} />
//         </Routes>
//       </main>

//     </div>
//   );
// }

// export default App;


// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import AuthPage from "./pages/AuthPage";
import ModeSelection from "./pages/ModeSelection";
import SingleDocDashboard from "./pages/SingleDocDashboard";
import CompareDashboard from "./pages/CompareDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <div className="app-root">
      <Navbar />
      <main className="app-main">
        <Routes>
          {/* Auth */}
          <Route path="/" element={<AuthPage />} />

          {/* Mode selection */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <ModeSelection />
              </ProtectedRoute>
            }
          />

          {/* Single document analysis */}
          <Route
            path="/dashboard/single"
            element={
              <ProtectedRoute>
                <SingleDocDashboard />
              </ProtectedRoute>
            }
          />

          {/* Gold vs Tampered comparison */}
          <Route
            path="/dashboard/compare"
            element={
              <ProtectedRoute>
                <CompareDashboard />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
