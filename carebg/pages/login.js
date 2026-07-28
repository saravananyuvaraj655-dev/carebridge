import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";

export default function Login() {

  const router = useRouter();

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        loginData
      );

      localStorage.setItem(
        "token",
        res.data.token
      );

      localStorage.setItem(
        "patient",
        JSON.stringify(res.data.patient)
      );

      alert("Login Successful");

      router.push("/patient/dashboard");

    } catch (error) {

      alert(error.response.data.message);

    }
  };

  return (
    <div style={{ width: "400px", margin: "50px auto" }}>

      <h2>Patient Login</h2>

      <form onSubmit={handleSubmit}>

        <input
          type="email"
          name="email"
          placeholder="Email"
          onChange={handleChange}
          required
        />

        <br /><br />

        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
          required
        />

        <br /><br />

        <button type="submit">
          Login
        </button>

      </form>

    </div>
  );
}