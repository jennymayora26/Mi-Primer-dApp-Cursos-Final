"use client";

import { useState } from "react";
import { formatEther, parseEther } from "viem";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { Address } from "@scaffold-ui/components";

export const AdminDashboard = () => {
  const [newCourseName, setNewCourseName] = useState("");
  const [newCoursePrice, setNewCoursePrice] = useState("");
  const [newCourseCapacity, setNewCourseCapacity] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState<bigint | null>(null);

  const { data: courses } = useScaffoldReadContract({
    contractName: "School",
    functionName: "getAllCourses",
  });

  const { data: enrolledStudents } = useScaffoldReadContract({
    contractName: "School",
    functionName: "getStudentsByCourse",
    args: selectedCourseId ? [selectedCourseId] : undefined,
  });

  const { data: approvedStudents } = useScaffoldReadContract({
    contractName: "School",
    functionName: "getApprovedStudentsByCourse",
    args: selectedCourseId ? [selectedCourseId] : undefined,
  });

  const { writeContractAsync: addCourse } = useScaffoldWriteContract("School");
  const { writeContractAsync: removeCourse } = useScaffoldWriteContract("School");
  const { writeContractAsync: approveStudent } = useScaffoldWriteContract("School");
  const { writeContractAsync: withdraw } = useScaffoldWriteContract("School");

  const [studentToApprove, setStudentToApprove] = useState("");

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

  const handleRemoveCourse = async (id: bigint) => {
    try {
      await removeCourse({
        functionName: "removeCourse",
        args: [id],
      });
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
      {/* Panel de Gestión de Cursos */}
      <div className="card bg-base-200 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl mb-4">Gestión de Cursos</h2>

          <div className="overflow-x-auto mb-6">
            <table className="table table-zebra w-full">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Precio</th>
                  <th>Inscritos</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {courses?.map((course) => (
                  <tr key={course.id.toString()}>
                    <td>{course.name}</td>
                    <td>{formatEther(course.price)} ETH</td>
                    <td>{course.enrolledCount.toString()} / {course.capacity.toString()}</td>
                    <td className="flex gap-2">
                      <button
                        className="btn btn-info btn-xs"
                        onClick={() => setSelectedCourseId(course.id)}
                      >
                        Ver Estudiantes
                      </button>
                      <button
                        className="btn btn-error btn-xs"
                        onClick={() => handleRemoveCourse(course.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
                {(!courses || courses.length === 0) && (
                  <tr>
                    <td colSpan={4} className="text-center">No hay cursos creados</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <h3 className="font-bold text-lg mb-2">Agregar Nuevo Curso</h3>
          <div className="flex flex-col md:flex-row gap-2">
            <input
              type="text"
              placeholder="Nombre"
              className="input input-bordered flex-1"
              value={newCourseName}
              onChange={e => setNewCourseName(e.target.value)}
            />
            <input
              type="number"
              placeholder="ETH"
              className="input input-bordered w-32"
              value={newCoursePrice}
              onChange={e => setNewCoursePrice(e.target.value)}
            />
            <input
              type="number"
              placeholder="Capacidad"
              className="input input-bordered w-32"
              value={newCourseCapacity}
              onChange={e => setNewCourseCapacity(e.target.value)}
            />
            <button className="btn btn-primary" onClick={handleAddCourse}>
              Crear
            </button>
          </div>
        </div>
      </div>

      {/* Visor de Estudiantes */}
      {selectedCourseId && (
        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            <div className="flex justify-between items-center mb-4">
              <h2 className="card-title">Estudiantes del Curso ID: {selectedCourseId.toString()}</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedCourseId(null)}>Cerrar</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-bold mb-2">Inscritos (Pagado)</h3>
                <ul className="list-disc pl-5">
                  {enrolledStudents?.map((addr) => (
                    <li key={addr} className="mb-1">
                      <Address address={addr} />
                    </li>
                  ))}
                  {(!enrolledStudents || enrolledStudents.length === 0) && <li>No hay inscritos</li>}
                </ul>
              </div>
              <div>
                <h3 className="font-bold mb-2 text-success">Aprobados</h3>
                <ul className="list-disc pl-5">
                  {approvedStudents?.map((addr) => (
                    <li key={addr} className="mb-1 text-success font-medium">
                      <Address address={addr} />
                    </li>
                  ))}
                  {(!approvedStudents || approvedStudents.length === 0) && <li>Ninguno aprobado</li>}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Resto de utilidades */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">Acción Rápida: Aprobar</h2>
            <div className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="Dirección del estudiante (0x...)"
                className="input input-bordered"
                value={studentToApprove}
                onChange={e => setStudentToApprove(e.target.value)}
              />
              <button className="btn btn-success" onClick={handleApprove}>
                Aprobar Estudiante
              </button>
            </div>
          </div>
        </div>

        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            <h2 className="card-title">Tesorería</h2>
            <button className="btn btn-warning h-full" onClick={handleWithdraw}>
              Retirar Fondos del Contrato
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
