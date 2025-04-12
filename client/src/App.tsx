import { BrowserRouter, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import DeveloperGamesPage from "./pages/DeveloperGamesPage";
import DeveloperGameEditPage from "./pages/DeveloperGameEditPage";
import DeveloperGameAddPage from "./pages/DeveloperGameAddPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route index element={<HomePage />} />
        <Route path='/developer/games' element={<DeveloperGamesPage />} />
        <Route path='/developer/games/:id/edit' element={<DeveloperGameEditPage />} />
        <Route path='/developer/games/create' element={<DeveloperGameAddPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
