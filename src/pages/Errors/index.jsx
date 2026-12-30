import { Route, Routes } from "react-router-dom";
import NotFound from "./NotFound";
import Unauthorized from "./Unauthorized";

function Errors() {
  return (
    <Routes>
      <Route index element={<NotFound />} />
      <Route path="not-found" element={<NotFound />} />
      <Route path="unauthorized" element={<Unauthorized />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default Errors;
