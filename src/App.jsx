// import { Navigate, Route, Routes } from "react-router";
// import ProtectedLayout from "./components/ProtectedLayout.jsx";
// import Splash from "./pages/Splash.jsx";
// import Login from "./pages/Login.jsx";
// import Signup from "./pages/Signup.jsx";
// import Home from "./pages/Home.jsx";
// import ProductDetail from "./pages/ProductDetail.jsx";
// import Profile from "./pages/Profile.jsx";

// export default function App() {
//   return (
//     <Routes>
//       <Route path="/" element={<Splash />} />
//       <Route path="/login" element={<Login />} />
//       <Route path="/signup" element={<Signup />} />

//       <Route element={<ProtectedLayout />}>
//         <Route path="/home" element={<Home />} />
//         <Route path="/product/:id" element={<ProductDetail />} />
//         <Route path="/profile" element={<Profile />} />
//       </Route>

//       <Route path="*" element={<Navigate to="/" replace />} />
//     </Routes>
//   );
// }

import { Navigate, Route, Routes } from "react-router";
import ProtectedLayout from "./components/ProtectedLayout.jsx";
import Splash from "./pages/Splash.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Home from "./pages/Home.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import PostItem from "./pages/PostItem.jsx";
import Profile from "./pages/Profile.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route element={<ProtectedLayout />}>
        <Route path="/home" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/post/:category" element={<PostItem />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}