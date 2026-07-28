import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function Dashboard() {

    const router = useRouter();

    const [patient, setPatient] = useState(null);

    useEffect(() => {

        const token = localStorage.getItem("token");

        if (!token) {
            router.push("/login");
        }

        const data = JSON.parse(localStorage.getItem("patient"));

        setPatient(data);

    }, []);

    return (

        <div style={{ padding: "40px" }}>

            <h1>Welcome to CareBridge</h1>

            <h2>
                Hello,
                {" "}
                {patient?.name}
            </h2>

            <p>Email : {patient?.email}</p>

            <p>Phone : {patient?.phone}</p>

            <p>Age : {patient?.age}</p>

            <p>Blood Group : {patient?.bloodGroup}</p>

        </div>

    );
}