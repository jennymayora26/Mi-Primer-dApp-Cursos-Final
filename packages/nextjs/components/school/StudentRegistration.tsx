"use client";

import { useState } from "react";
import { useScaffoldWriteContract, useScaffoldReadContract } from "~~/hooks/scaffold-eth";

export const StudentRegistration = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");

    const { writeContractAsync: registerStudent } = useScaffoldWriteContract("School");

    const { data: studentData } = useScaffoldReadContract({
        contractName: "School",
        functionName: "students",
        args: [undefined], // Current user
    });

    const isRegistered = studentData && studentData[6] === true; // studentData.isRegistered is at valid index if struct return works, usually better to check bool

    const handleRegister = async () => {
        try {
            await registerStudent({
                functionName: "registerStudent",
                args: [name, email],
            });
        } catch (e) {
            console.error(e);
        }
    };

    if (isRegistered) {
        return (
            <div className="card w-96 bg-base-100 shadow-xl">
                <div className="card-body">
                    <h2 className="card-title text-green-500">¡Registrado!</h2>
                    <p>Bienvenido, {studentData[0]}.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="card w-96 bg-base-100 shadow-xl">
            <div className="card-body">
                <h2 className="card-title">Registro de Estudiante</h2>
                <div className="form-control w-full max-w-xs">
                    <label className="label">
                        <span className="label-text">Nombre Completo</span>
                    </label>
                    <input
                        type="text"
                        placeholder="Ej. Juan Pérez"
                        className="input input-bordered w-full max-w-xs"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>
                <div className="form-control w-full max-w-xs">
                    <label className="label">
                        <span className="label-text">Correo Electrónico</span>
                    </label>
                    <input
                        type="email"
                        placeholder="juan@ejemplo.com"
                        className="input input-bordered w-full max-w-xs"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className="card-actions justify-end mt-4">
                    <button className="btn btn-primary" onClick={handleRegister}>Registrarse</button>
                </div>
            </div>
        </div>
    );
};
