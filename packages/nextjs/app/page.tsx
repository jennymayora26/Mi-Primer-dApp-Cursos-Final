"use client";

import { useState } from "react";
import type { NextPage } from "next";
import { StudentRegistration } from "~~/components/school/StudentRegistration";
import { CourseList } from "~~/components/school/CourseList";
import { AdminDashboard } from "~~/components/school/AdminDashboard";

const Home: NextPage = () => {
  const [role, setRole] = useState<"student" | "admin">("student");

  return (
    <div className="flex flex-col flex-grow pt-10 px-5 gap-10">
      <div className="flex justify-center mb-8">
        <div className="tabs tabs-boxed">
          <a
            className={`tab ${role === "student" ? "tab-active" : ""}`}
            onClick={() => setRole("student")}
          >
            Estudiante
          </a>
          <a
            className={`tab ${role === "admin" ? "tab-active" : ""}`}
            onClick={() => setRole("admin")}
          >
            Administrador
          </a>
        </div>
      </div>

      {role === "student" ? (
        <div className="flex flex-col gap-10 items-center">
          <h1 className="text-4xl font-bold">Panel de Estudiante</h1>
          <StudentRegistration />
          <div className="w-full max-w-4xl">
            <h2 className="text-2xl font-bold mb-4 text-center">Cursos Disponibles</h2>
            <CourseList />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-10 items-center">
          <h1 className="text-4xl font-bold text-secondary">Panel de Administrador</h1>
          <div className="w-full max-w-2xl">
            <AdminDashboard />
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
