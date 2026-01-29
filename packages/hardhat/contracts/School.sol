// SPDX-License-Identifier: MIT
// Especifica la versión de Solidity compatible con este contrato
pragma solidity >=0.8.0 <0.9.0;

// Importa el contrato Ownable de OpenZeppelin para la gestión de permisos
import "@openzeppelin/contracts/access/Ownable.sol";

// Definición del contrato School que hereda de Ownable
contract School is Ownable {

    // Constructor que inicializa el propietario del contrato con la dirección que lo despliega
    constructor() Ownable(msg.sender) {}

    // Estructura que representa un curso dentro de la escuela
    struct Course {
        uint256 id;                 // Identificador único del curso
        string name;                // Nombre del curso
        uint256 price;              // Precio de inscripción en wei
        uint256 capacity;           // Capacidad máxima de estudiantes
        uint256 enrolledCount;      // Cantidad actual de estudiantes inscritos
        bool isOpen;                // Estado que indica si el curso acepta inscripciones
    }

    // Estructura que representa a un estudiante
    struct Student {
        string name;               // Nombre del estudiante
        string email;              // Correo electrónico del estudiante
        address wallet;            // Dirección de la billetera del estudiante
        uint256 enrolledCourseId;  // ID del curso en el que está inscrito
        bool hasPaid;              // Indica si el estudiante ha realizado el pago
        bool isApproved;           // Indica si el administrador ha aprobado la inscripción
        bool isRegistered;         // Indica si el estudiante ya está registrado en el sistema
    }

    // Contador para generar el siguiente ID de curso disponible
    uint256 public nextCourseId = 1;

    // Almacenamiento de cursos mapeados por su ID
    mapping(uint256 => Course) public courses;
    // Almacenamiento de estudiantes mapeados por su dirección de billetera
    mapping(address => Student) public students;
    // Registro de las direcciones de estudiantes inscritos en cada curso (por ID de curso)
    mapping(uint256 => address[]) public courseStudents;

    // Eventos para notificar acciones importantes en la blockchain
    event CourseAdded(uint256 indexed id, string name, uint256 price, uint256 capacity); // Se emite al añadir un curso
    event StudentRegistered(address indexed student, string name);                        // Se emite al registrar un estudiante
    event StudentEnrolled(address indexed student, uint256 indexed courseId, uint256 amount); // Se emite al inscribirse en un curso
    event StudentApproved(address indexed student, uint256 courseId);                     // Se emite al aprobar un estudiante
    event FundsWithdrawn(address indexed owner, uint256 amount);                         // Se emite al retirar fondos
    event CourseRemoved(uint256 indexed id);                                             // Se emite al eliminar un curso

    // Modificador para restringir el acceso solo a estudiantes ya registrados
    modifier onlyRegistered() {
        require(students[msg.sender].isRegistered, "No estas registrado");
        _;
    }

    // Función para que el propietario añada un nuevo curso
    function addCourse(string memory _name, uint256 _price, uint256 _capacity) public onlyOwner {
        // Se crea y almacena el nuevo curso en el mapeo
        courses[nextCourseId] = Course({
            id: nextCourseId, 
            name: _name, 
            price: _price, 
            capacity: _capacity, 
            enrolledCount: 0, 
            isOpen: true
        });
        
        // Se emite el evento de curso añadido
        emit CourseAdded(nextCourseId, _name, _price, _capacity);
        // Se incrementa el contador para el próximo curso
        nextCourseId++;
    }

    // Función para que el propietario elimine un curso (si se creó por error)
    function removeCourse(uint256 _courseId) public onlyOwner {
        require(courses[_courseId].id != 0, "El curso no existe");
        
        // Eliminamos el curso del mapeo
        delete courses[_courseId];
        
        // Emitimos el evento de eliminación
        emit CourseRemoved(_courseId);
    }

    // Función para que el propietario apruebe la inscripción de un estudiante
    function approveStudent(address _student) public onlyOwner {
        Student storage student = students[_student];

        // Verificaciones de seguridad antes de aprobar
        require(student.isRegistered, "El estudiante no esta registrado");
        require(student.hasPaid, "El estudiante no ha pagado");
        require(!student.isApproved, "El estudiante ya esta aprobado");

        // Se marca al estudiante como aprobado
        student.isApproved = true;
        // Se emite el evento de aprobación
        emit StudentApproved(_student, student.enrolledCourseId);
    }

    // Función para que el propietario retire los fondos acumulados en el contrato
    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance; // Obtiene el balance total del contrato
        // Transfiere el balance al propietario
        (bool sent, ) = owner().call{value: balance}("");
        require(sent, "Fallo en la transferencia de fondos");

        // Emite el evento de retiro de fondos
        emit FundsWithdrawn(owner(), balance);
    }

    // Función para que un nuevo estudiante se registre en el sistema
    function registerStudent(string memory _name, string memory _email) public {
        // Verifica que el estudiante no esté ya registrado
        require(!students[msg.sender].isRegistered, "Ya te encuentras registrado");
        // Crea el perfil del estudiante y lo guarda en el mapeo
        students[msg.sender] = Student({
            name: _name, 
            email: _email, 
            wallet: msg.sender, 
            enrolledCourseId: 0, 
            hasPaid: false, 
            isApproved: false, 
            isRegistered: true
        });

        // Emite el evento de registro de estudiante
        emit StudentRegistered(msg.sender, _name);
    }

    // Función para que un estudiante registrado se inscriba en un curso pagando el precio
    function enrollInCourse(uint256 _courseId) public payable onlyRegistered {
        Course storage course = courses[_courseId];
        Student storage student = students[msg.sender];

        // Validaciones para la inscripción
        require(msg.sender != owner(), "El administrador no puede inscribirse en cursos");
        require(course.id != 0, "El curso no existe o fue eliminado");
        require(course.isOpen, "El curso esta cerrado");
        require(course.enrolledCount < course.capacity, "El curso esta lleno");
        require(student.enrolledCourseId == 0, "Ya estas inscrito en un curso");
        require(msg.value == course.price, "Debes enviar el monto exacto del curso");

        // Actualiza el estado del estudiante
        student.enrolledCourseId = _courseId;
        student.hasPaid = true;

        // Actualiza el estado del curso e incrementa la cuenta de inscritos
        course.enrolledCount++;
        courseStudents[_courseId].push(msg.sender);

        // Si se alcanza la capacidad máxima, se cierra el curso automáticamente
        if (course.enrolledCount == course.capacity) {
            course.isOpen = false;
        }

        // Emite el evento de inscripción exitosa
        emit StudentEnrolled(msg.sender, _courseId, msg.value);
    }

    // Función de consulta para obtener la lista de todos los cursos registrados (que no han sido eliminados)
    function getAllCourses() public view returns (Course[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 1; i < nextCourseId; i++) {
            if (courses[i].id != 0) {
                activeCount++;
            }
        }

        Course[] memory list = new Course[](activeCount);
        uint256 currentIndex = 0;
        for (uint256 i = 1; i < nextCourseId; i++) {
            if (courses[i].id != 0) {
                list[currentIndex] = courses[i];
                currentIndex++;
            }
        }
        return list;
    }

    // Función de consulta para obtener las direcciones de los estudiantes de un curso específico
    function getStudentsByCourse(uint256 _courseId) public view returns (address[] memory) {
        return courseStudents[_courseId];
    }

    // Función de consulta para obtener solo los estudiantes aprobados de un curso específico
    function getApprovedStudentsByCourse(uint256 _courseId) public view returns (address[] memory) {
        address[] memory allStudents = courseStudents[_courseId];
        uint256 approvedCount = 0;
        
        // Primero contamos cuántos están aprobados
        for (uint256 i = 0; i < allStudents.length; i++) {
            if (students[allStudents[i]].isApproved) {
                approvedCount++;
            }
        }
        
        // Creamos el array con el tamaño exacto
        address[] memory approvedList = new address[](approvedCount);
        uint256 currentIndex = 0;
        for (uint256 i = 0; i < allStudents.length; i++) {
            if (students[allStudents[i]].isApproved) {
                approvedList[currentIndex] = allStudents[i];
                currentIndex++;
            }
        }
        
        return approvedList;
    }
}
