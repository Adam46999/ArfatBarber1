import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function InstagramCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/login", { replace: true });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      جاري تسجيل الدخول عبر إنستغرام...
    </div>
  );
}

export default InstagramCallback;
