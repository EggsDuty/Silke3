import { BrowserRouter, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import DeveloperGamesPage from "./pages/DeveloperGamesPage";
import DeveloperGameEditPage from "./pages/DeveloperGameEditPage";
import DeveloperGameAddPage from "./pages/DeveloperGameAddPage";
import GamePage from "./pages/GamePage";
import NavBar from "./components/NavBar";

function App() {
  return (
    <>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route index element={<HomePage />} />
          <Route path='/developers/:developerId/games' element={<DeveloperGamesPage />} />
          <Route path='/developers/:developerId/games/:id/edit' element={<DeveloperGameEditPage />} />
          <Route path='/developers/:developerId/games/create' element={<DeveloperGameAddPage />} />
          <Route path='/games/:id' element={<GamePage />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
