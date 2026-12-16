import "./style/App.css";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./page/Layout";
import { HomePage } from "./page/HomePage";
import { CountryDetailPage } from "./page/CountryDetailPage";
import { DepartementsPage } from "./page/DepartementsPage";
import { QuizzPage } from "./page/QuizzPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="revision/departements" element={<DepartementsPage />} />
        <Route
          path="departements"
          element={<Navigate to="/revision/departements" replace />}
        />
        <Route path="countries/:code" element={<CountryDetailPage />} />
        <Route path="quizz" element={<QuizzPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
