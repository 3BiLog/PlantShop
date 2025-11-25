import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Đăng ký thất bại");
      setSuccess("Đăng ký thành công, vui lòng đăng nhập");
      setTimeout(()=>navigate("/login"), 800);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white border rounded-xl p-6 shadow-sm">
        <h1 className="text-2xl font-bold mb-4">Đăng ký</h1>
        {error && <p className="text-red-600 mb-2">{error}</p>}
        {success && <p className="text-green-600 mb-2">{success}</p>}
        <form onSubmit={onSubmit} className="grid gap-3">
          <input className="border p-2 rounded" placeholder="Họ tên" value={name} onChange={(e)=>setName(e.target.value)} />
          <input className="border p-2 rounded" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
          <input type="password" className="border p-2 rounded" placeholder="Mật khẩu" value={password} onChange={(e)=>setPassword(e.target.value)} />
          <button className="px-4 py-2 bg-green-600 text-white rounded">Đăng ký</button>
        </form>
      </div>
    </div>
  );
};

export default Register;

