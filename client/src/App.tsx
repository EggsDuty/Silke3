import { BrowserRouter, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import DeveloperGamesPage from "./pages/DeveloperGamesPage";
import DeveloperGameEditPage from "./pages/DeveloperGameEditPage";
import DeveloperGameAddPage from "./pages/DeveloperGameAddPage";
import GamePage from "./pages/GamePage";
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
            <Route path='/developers/:developerId/games' element={<DeveloperGamesPage />} />
            <Route path='/developers/:developerId/games/:id/edit' element={<DeveloperGameEditPage />} />
            <Route path='/developers/:developerId/games/create' element={<DeveloperGameAddPage />} />
            <Route path='/games/:id' element={<PrivateRoute requiredRole={Role.Developer}><GamePage /></PrivateRoute>} />
            <Route path='/login' element={<LoginPage />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
