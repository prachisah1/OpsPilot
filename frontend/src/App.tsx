import { useEffect, useState } from "react";
import axios from "axios";

function App() {

  const [status, setStatus] = useState("");

  useEffect(() => {

    axios
      .get("http://localhost:8001/health")
      .then((res) => setStatus(res.data.status));

  }, []);

  return (
    <div>
      <h1>OpsPilot</h1>
      <p>Backend Status: {status}</p>
    </div>
  );
}

export default App;