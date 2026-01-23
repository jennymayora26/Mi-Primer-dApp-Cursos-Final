"use client";

import { useState } from "react";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { formatEther, parseEther } from "viem";

export const AdminDashboard = () => {
    const [newCourseName, setNewCourseName] = useState("");
    const [newCoursePrice, setNewCoursePrice] = useState("");
    const [newCourseCapacity, setNewCourseCapacity] = useState("");

    const { data: courses } = useScaffoldReadContract({
        contractName: "School",
        functionName: "getAllCourses",
    });

    const { writeContractAsync: addCourse } = useScaffoldWriteContract("School");
    // Ideally we would fetch all students, but solidity doesn't have getAllStudents easily without iterating or a new mapping approach.
    // For simplicity in this "beginner" dApp, we might not show a full list of students unless we add that to the contract.
    // However, the prompt asks for "verificar pagos y aprobar estudiantes".
    // I will stick to adding courses for now and maybe a mechanism to 'approve' if I know the address. 
    // Or I'll rely on the user inputting the address to approve. 

    const [studentToApprove, setStudentToApprove] = useState("");
    const { writeContractAsync: approveStudent } = useScaffoldWriteContract("School");
    const { writeContractAsync: withdraw } = useScaffoldWriteContract("School");

    const handleAddCourse = async () => {
        if (!newCourseName || !newCoursePrice || !newCourseCapacity) return;
        try {
            await addCourse({
                functionName: "addCourse",
                args: [newCourseName, parseEther(newCoursePrice), BigInt(newCourseCapacity)],
            });
            setNewCourseName("");
            setNewCoursePrice("");
            setNewCourseCapacity("");
        } catch (e) {
            console.error(e);
        }
    };

    const handleApprove = async () => {
        try {
            await approveStudent({
                functionName: "approveStudent",
                args: [studentToApprove],
            });
            setStudentToApprove("");
        } catch (e) {
            console.error(e);
        }
    };

    const handleWithdraw = async () => {
        try {
            await withdraw({
                functionName: "withdraw",
            });
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="flex flex-col gap-8">
            <div className="card bg-base-200 shadow-xl">
                <div className="card-body">
                    <h2 className="card-title">Agregar Nuevo Curso</h2>
                    <div className="flex flex-col gap-2">
                        <input
                            type="text"
                            placeholder="Nombre del Curso"
                            className="input input-bordered"
                            value={newCourseName}
                            onChange={(e) => setNewCourseName(e.target.value)}
                        />
                        <input
                            type="number"
                            placeholder="Precio (ETH)"
                            className="input input-bordered"
                            value={newCoursePrice}
                            onChange={(e) => setNewCoursePrice(e.target.value)}
                        />
                        <input
                            type="number"
                            placeholder="Capacidad"
                            className="input input-bordered"
                            value={newCourseCapacity}
                            onChange={(e) => setNewCourseCapacity(e.target.value)}
                        />
                        <button className="btn btn-secondary mt-2" onClick={handleAddCourse}>Crear Curso</button>
                    </div>
                </div>
            </div>

            <div className="card bg-base-200 shadow-xl">
                <div className="card-body">
                    <h2 className="card-title">Aprobar Estudiante</h2>
                    <p className="text-sm">Ingresa la dirección del estudiante para aprobar su inscripción.</p>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="0x..."
                            className="input input-bordered w-full"
                            value={studentToApprove}
                            onChange={(e) => setStudentToApprove(e.target.value)}
                        />
                        <button className="btn btn-success" onClick={handleApprove}>Aprobar</button>
                    </div>
                </div>
            </div>

            <div className="card bg-base-200 shadow-xl">
                <div className="card-body">
                    <h2 className="card-title">Gestión de Fondos</h2>
                    <button className="btn btn-warning" onClick={handleWithdraw}>Retirar Fondos</button>
                </div>
            </div>
        </div>
    );
};
