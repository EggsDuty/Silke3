import { BrowserRouter, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import DeveloperGamesPage from "./pages/DeveloperGamesPage";
import DeveloperGameEditPage from "./pages/DeveloperGameEditPage";
import DeveloperGameAddPage from "./pages/DeveloperGameAddPage";
import GamePage from "./pages/GamePage";
import CartViewPage from "./pages/CartViewPage";
import NavBar from "./components/NavBar";
import LoginPage from "./pages/LoginPage";
import { AuthProvider } from "./components/api/AuthProvider";
import PrivateRoute from "./components/api/PrivateRoute";
import { Role } from "./components/types";

function App() {
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <NavBar />
          <Routes>
            <Route index element={<PrivateRoute><HomePage /></PrivateRoute>} />
            <Route path='/developer/games' element={<DeveloperGamesPage />} />
            <Route path='/developer/games/create' element={<DeveloperGameAddPage />} />
            <Route path='/developer/games/:id/edit' element={<DeveloperGameEditPage />} />
            <Route path='/games/:id' element={<PrivateRoute requiredRole={Role.Developer}><GamePage /></PrivateRoute>} />
            <Route path='/login' element={<LoginPage />} />
            <Route path='/carts' element={<CartViewPage />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
