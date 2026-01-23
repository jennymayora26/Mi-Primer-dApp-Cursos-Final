"use client";

import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { formatEther } from "viem";

export const CourseList = () => {
    const { data: courses } = useScaffoldReadContract({
        contractName: "School",
        functionName: "getAllCourses",
    });

    const { writeContractAsync: payCourse } = useScaffoldWriteContract("School");

    const handleJoin = async (courseId: bigint, price: bigint) => {
        try {
            await payCourse({
                functionName: "payCourse",
                args: [courseId],
                value: price,
            });
        } catch (e) {
            console.error(e);
        }
    };

    if (!courses || courses.length === 0) {
        return <div className="text-center p-4">Cargando cursos o no hay cursos disponibles...</div>;
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
                <div key={course.id} className="card bg-base-100 shadow-xl border border-base-300">
                    <div className="card-body">
                        <h2 className="card-title">{course.name}</h2>
                        <ul className="text-sm">
                            <li>Precio: <strong>{formatEther(course.price)} ETH</strong></li>
                            <li>Cupos: {course.enrolledCount.toString()} / {course.capacity.toString()}</li>
                        </ul>
                        <div className="card-actions justify-end mt-4">
                            {course.isOpen && course.enrolledCount < course.capacity ? (
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => handleJoin(course.id, course.price)}
                                >
                                    Inscribirse y Pagar
                                </button>
                            ) : (
                                <button className="btn btn-disabled btn-sm">Cerrado / Lleno</button>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};
