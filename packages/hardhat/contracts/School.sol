//SPDX-License-Identifier: MIT
pragma solidity >=0.8.0 <0.9.0;

import "hardhat/console.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract School is Ownable {

    struct Course {
        uint256 id;
        string name;
        uint256 price;
        uint256 capacity;
        uint256 enrolledCount;
        bool isOpen;
    }

    struct Student {
        string name;
        string email;
        address walletAddress;
        uint256 enrolledCourseId;
        bool hasPaid;
        bool isApproved;
        bool isRegistered;
    }

    uint256 public nextCourseId = 1;
    mapping(uint256 => Course) public courses;
    mapping(address => Student) public students;
    mapping(uint256 => address[]) public courseStudents;

    event CourseAdded(uint256 id, string name, uint256 price, uint256 capacity);
    event StudentRegistered(address student, string name);
    event PaymentReceived(address student, uint256 amount, uint256 courseId);
    event StudentApproved(address student, uint256 courseId);
    event FundsWithdrawn(address owner, uint256 amount);

    constructor() Ownable(msg.sender) {}

    modifier onlyRegistered() {
        require(students[msg.sender].isRegistered, "Must be registered");
        _;
    }

    function addCourse(string memory _name, uint256 _price, uint256 _capacity) public onlyOwner {
        courses[nextCourseId] = Course(nextCourseId, _name, _price, _capacity, 0, true);
        emit CourseAdded(nextCourseId, _name, _price, _capacity);
        nextCourseId++;
    }

    function registerStudent(string memory _name, string memory _email) public {
        require(!students[msg.sender].isRegistered, "Already registered");
        students[msg.sender] = Student(_name, _email, msg.sender, 0, false, false, true);
        emit StudentRegistered(msg.sender, _name);
    }

    function payCourse(uint256 _courseId) public payable onlyRegistered {
        Course storage course = courses[_courseId];
        require(course.isOpen, "Course not open");
        require(course.enrolledCount < course.capacity, "Course full");
        require(msg.value >= course.price, "Insufficient payment");
        require(!students[msg.sender].hasPaid, "Already paid");

        students[msg.sender].enrolledCourseId = _courseId;
        students[msg.sender].hasPaid = true;
        // Optimization: Don't increment enrolledCount here if you want to wait for approval, 
        // but typically payment reserves spot. We'll reserve it here.
        course.enrolledCount++; 
        courseStudents[_courseId].push(msg.sender);

        emit PaymentReceived(msg.sender, msg.value, _courseId);
    }

    function getAllCourses() public view returns (Course[] memory) {
        Course[] memory allCourses = new Course[](nextCourseId - 1);
        for (uint256 i = 1; i < nextCourseId; i++) {
            allCourses[i - 1] = courses[i];
        }
        return allCourses;
    }

    function approveStudent(address _studentAddr) public onlyOwner {
        Student storage student = students[_studentAddr];
        require(student.isRegistered, "Student not registered");
        require(student.hasPaid, "Student has not paid");
        require(!student.isApproved, "Already approved");

        student.isApproved = true;
        emit StudentApproved(_studentAddr, student.enrolledCourseId);
    }

    function withdraw() public onlyOwner {
        uint256 balance = address(this).balance;
        (bool sent, ) = owner().call{value: balance}("");
        require(sent, "Failed to send Ether");
        emit FundsWithdrawn(msg.sender, balance);
    }

    // Helper to get all students for a course (for UI)
    function getStudentsByCourse(uint256 _courseId) public view returns (address[] memory) {
        return courseStudents[_courseId];
    }
}
