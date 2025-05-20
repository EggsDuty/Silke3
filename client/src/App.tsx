import { BrowserRouter, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import DeveloperGamesPage from "./pages/DeveloperGamesPage";
import DeveloperGameEditPage from "./pages/DeveloperGameEditPage";
import DeveloperGameAddPage from "./pages/DeveloperGameAddPage";
import GamePage from "./pages/GamePage";
import CartViewPage from "./pages/CartViewPage";
import OrderPage from "./pages/OrderPage";
import OrderReviewPage from "./pages/OrderReviewPage";
import NavBar from "./components/NavBar";
import LoginPage from "./pages/LoginPage";
import { AuthProvider } from "./components/api/AuthProvider";
import PrivateRoute from "./components/api/PrivateRoute";
import { Role } from "./components/types";
import GameRecommendationPage from "./pages/GameRecommendationPage";
import RegisterPage from "./pages/RegisterPage";
import GamesPage from "./pages/GamesPage";
import WalletAddPage from "./pages/WalletAddPage";
import WalletPage from "./pages/WalletPage";

function App() {
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <NavBar />
          <Routes>
            <Route index element={<PrivateRoute><HomePage /></PrivateRoute>} />
            <Route path='/register' element={<RegisterPage />} />
            <Route path='/developer/games' element={<DeveloperGamesPage />} />
            <Route path='/developer/games/create' element={<DeveloperGameAddPage />} />
            <Route path='/developer/games/:id/edit' element={<DeveloperGameEditPage />} />
            <Route path='/games/recommended' element={<PrivateRoute requiredRole={Role.client}><GameRecommendationPage /></PrivateRoute>} />
            <Route path='/games/:id' element={<PrivateRoute requiredRole={Role.developer}><GamePage /></PrivateRoute>} />
            <Route path='/login' element={<LoginPage />} />
            <Route path='/carts' element={<CartViewPage />} />
            <Route path='/games' element={<GamesPage />} />
            <Route path='/checkout' element={<OrderPage />} />
            <Route path='/checkoutReview/:id' element={<OrderReviewPage />} />
            <Route path='/wallet/add' element={<WalletAddPage />} />
            <Route path='/wallet' element={<WalletPage />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
