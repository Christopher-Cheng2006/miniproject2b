class Course {
    constructor(data) {
        this.id = data.id || '';
        this.title = data.title || '';
        this.department = data.department || '';
        this.level = data.level || 0;
        this.credits = data.credits || 0;
        this.instructor = data.instructor || null;
        this.description = data.description || '';
        this.semester = data.semester || '';
        this.postedTime = data.postedTime || new Date().toISOString();
        this.type = data.type || 'Academic';
        this.skills = data.skills || [];
    }

    // Get formatted course details
    getFormattedDetails() {
        return {
            id: this.id,
            title: this.title,
            department: this.department,
            level: `${this.level} Level`,
            credits: `${this.credits} credit${this.credits !== 1 ? 's' : ''}`,
            instructor: this.instructor || 'Not assigned',
            description: this.description,
            semester: this.semester,
            type: this.type,
            skills: this.skills.join(', ') || 'None specified'
        };
    }

    // Get display summary for list view
    getDisplaySummary() {
        return {
            id: this.id,
            title: this.title,
            semester: this.semester,
            level: this.level,
            instructor: this.instructor
        };
    }

    // Format posted time as relative time (e.g., "2 days ago")
    getPostedTimeRelative() {
        const posted = new Date(this.postedTime);
        const now = new Date();
        const diffTime = Math.abs(now - posted);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return '1 day ago';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
        return `${Math.ceil(diffDays / 30)} months ago`;
    }

    // Check if course matches search criteria
    matchesCriteria(criteria) {
        const searchTerm = criteria.searchTerm?.toLowerCase();
        if (searchTerm) {
            const searchableFields = [
                this.id.toLowerCase(),
                this.title.toLowerCase(),
                this.department.toLowerCase(),
                this.description.toLowerCase(),
                this.instructor?.toLowerCase() || ''
            ];
            if (!searchableFields.some(field => field.includes(searchTerm))) {
                return false;
            }
        }

        if (criteria.department && criteria.department !== 'All' && this.department !== criteria.department) {
            return false;
        }

        if (criteria.level && criteria.level !== 'All' && this.level.toString() !== criteria.level) {
            return false;
        }

        if (criteria.credits && criteria.credits !== 'All' && this.credits.toString() !== criteria.credits) {
            return false;
        }

        if (criteria.instructor && criteria.instructor !== 'All' && (!this.instructor || this.instructor !== criteria.instructor)) {
            return false;
        }

        return true;
    }

    // Get semester as sortable value
    getSemesterValue() {
        const [season, year] = this.semester.split(' ');
        const seasonOrder = { 'Spring': 1, 'Summer': 2, 'Fall': 3, 'Winter': 4 };
        return parseInt(year) * 10 + (seasonOrder[season] || 0);
    }

    // Static method to create Course instances from raw data
    static createFromArray(dataArray) {
        return dataArray.map(data => new Course(data));
    }

    // Static method to get available departments from course array
    static getDepartments(courses) {
        return [...new Set(courses.map(course => course.department))].sort();
    }

    // Static method to get available levels from course array
    static getLevels(courses) {
        return [...new Set(courses.map(course => course.level))].sort((a, b) => a - b);
    }

    // Static method to get available credits from course array
    static getCredits(courses) {
        return [...new Set(courses.map(course => course.credits))].sort((a, b) => a - b);
    }

    // Static method to get available instructors from course array
    static getInstructors(courses) {
        return [...new Set(courses.map(course => course.instructor))]
            .filter(instructor => instructor !== null && instructor !== undefined && instructor !== '')
            .sort();
    }
}

let coursesData = [];
let courseInstances = [];
let filteredCourses = [];

document.getElementById("fileInput").addEventListener("change", handleFileUpload);

function handleFileUpload(event) {
    const file = event.target.files[0];
    const status = document.getElementById("uploadStatus");

    if (!file) {
        status.textContent = "No file selected.";
        status.style.color = "red";
        return;
    }

    if (!file.name.endsWith(".json")) {
        status.textContent = "Invalid JSON file format.";
        status.style.color = "red";
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const rawData = JSON.parse(e.target.result);

            if (!Array.isArray(rawData)) {
                throw new Error("JSON root must be an array.");
            }

            // Create Course instances from raw data
			courseInstances = Course.createFromArray(rawData);
			coursesData = rawData;
            status.textContent = `File loaded successfully! (${courseInstances.length} courses)`;
            status.style.color = "green";

            document.getElementById("controls").style.display = "block";
			resetFiltersAndDisplay();

        } catch (error) {
            status.textContent = "Error parsing JSON: " + error.message;
            status.style.color = "red";
        }
    };

    reader.onerror = function() {
        status.textContent = "Error reading the file.";
        status.style.color = "red";
    };

    reader.readAsText(file);
}

function resetFiltersAndDisplay() {
    // Populate dropdowns first using Course class static methods
    populateDropdowns(courseInstances);
    
    // Reset all dropdowns to "All" or "none"
    document.getElementById('dropdown1').value = 'All';
    document.getElementById('dropdown2').value = 'All';
    document.getElementById('dropdown3').value = 'All';
    document.getElementById('dropdown4').value = 'All';
    document.getElementById('dropdown5').value = 'none';
    
    // Reset filtered courses to show all courses
    filteredCourses = [...courseInstances];
    
    // Display the course list with first course selected
    displayCourseList();
}


        function displayCourseList() {
            const courseList = document.getElementById('courseList');
            courseList.innerHTML = '';

            if (coursesData.length === 0) {
                courseList.innerHTML = '<div class="no-selection">No courses found</div>';
                return;
            }

            coursesData.forEach((course, index) => {
                const courseItem = document.createElement('div');
                courseItem.className = 'course-item';
                if (index === 0) {
                    courseItem.classList.add('active');
                    displayCourseDetails(course);
                }
                
                courseItem.innerHTML = `
                    <div class="course-id">${course.id}</div>
                    <div class="course-title">${course.title}</div>
                `;
                
                courseItem.addEventListener('click', () => {
                    // Remove active class from all items
                    document.querySelectorAll('.course-item').forEach(item => {
                        item.classList.remove('active');
                    });
                    // Add active class to clicked item
                    courseItem.classList.add('active');
                    // Display course details
                    displayCourseDetails(course);
                });
                
                courseList.appendChild(courseItem);
            });
        }

        function displayCourseDetails(course) {
            const courseDetails = document.getElementById('courseDetails');
            const details = course.getFormattedDetails();
            courseDetails.innerHTML = `
               <div class="detail-header">
            <h3 class="course-detail-title">${details.title}</h3>
            <div class="course-detail-id">${details.id}</div>
        </div>
        
        <div class="detail-grid">
            <div class="detail-item">
                <div class="detail-label">Department</div>
                <div class="detail-value">${details.department}</div>
            </div>
            
            <div class="detail-item">
                <div class="detail-label">Level</div>
                <div class="detail-value">${details.level}</div>
            </div>
            
            <div class="detail-item">
                <div class="detail-label">Credits</div>
                <div class="detail-value">${details.credits}</div>
            </div>
            
            <div class="detail-item">
                <div class="detail-label">Instructor</div>
                <div class="detail-value">${details.instructor}</div>
            </div>
            
            <div class="detail-item">
                <div class="detail-label">Semester</div>
                <div class="detail-value">${details.semester}</div>
            </div>
            
            <div class="detail-item">
                <div class="detail-label">Course Type</div>
                <div class="detail-value">${details.type}</div>
            </div>
            
            ${details.skills !== 'None specified' ? `
            <div class="detail-item">
                <div class="detail-label">Skills</div>
                <div class="detail-value">${details.skills}</div>
            </div>
            ` : ''}
        </div>
        
        <div class="detail-item-full">
            <div class="detail-label">Description</div>
            <div class="detail-value">${details.description}</div>
        </div>
            `;
        }

function populateDropdowns(courses) {
    populateDepartmentDropdown(courses);
    populateLevelDropdown(courses);
    populateCreditsDropdown(courses);
    populateInstructorDropdown(courses);
    populateSortDropdown();
	
	// Add event listeners for filtering
    addFilterEventListeners();
}

function addFilterEventListeners() {
    // Add change listeners to all filter dropdowns
    document.getElementById('dropdown1').addEventListener('change', applyFilters);
    document.getElementById('dropdown2').addEventListener('change', applyFilters);
    document.getElementById('dropdown3').addEventListener('change', applyFilters);
    document.getElementById('dropdown4').addEventListener('change', applyFilters);
    document.getElementById('dropdown5').addEventListener('change', applySorting);
}

function applyFilters() {
    const departmentFilter = document.getElementById('dropdown1').value;
    const levelFilter = document.getElementById('dropdown2').value;
    const creditsFilter = document.getElementById('dropdown3').value;
    const instructorFilter = document.getElementById('dropdown4').value;
    
    filteredCourses = courseInstances.filter(course => 
        course.matchesCriteria({
            department: departmentFilter,
            level: levelFilter,
            credits: creditsFilter,
            instructor: instructorFilter
        })
    );
    applySorting(); // Apply current sorting to filtered results
}

function applySorting() {
    const sortBy = document.getElementById('dropdown5').value;
    
    let sortedCourses = [...filteredCourses];
    
    switch(sortBy) {
        case 'id_asc':
            sortedCourses.sort((a, b) => a.id.localeCompare(b.id));
            break;
        case 'id_desc':
            sortedCourses.sort((a, b) => b.id.localeCompare(a.id));
            break;
        case 'title_asc':
            sortedCourses.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'title_desc':
            sortedCourses.sort((a, b) => b.title.localeCompare(a.title));
            break;
		case 'semester_asc': 
            sortedCourses.sort((a, b) => a.getSemesterValue() - b.getSemesterValue()); 
            break;
        case 'semester_desc': 
            sortedCourses.sort((a, b) => b.getSemesterValue() - a.getSemesterValue());  
            break;
        case 'none':
        default:
            // No sorting needed
            break;
    }
    
    displayCourseList(sortedCourses);
}

// Update displayCourseList to use filtered data
function displayCourseList(courses = filteredCourses) {
    const courseList = document.getElementById('courseList');
	const courseDetails = document.getElementById('courseDetails');
    courseList.innerHTML = '';

    if (courses.length === 0) {
        courseList.innerHTML = '<div class="no-selection">No courses match your filters</div>';
        document.getElementById('courseDetails').innerHTML = '<div class="no-selection">Select a course to view details</div>';
        return;
    }

    courses.forEach((course, index) => {
        const courseItem = document.createElement('div');
        courseItem.className = 'course-item';
        if (index === 0) {
            courseItem.classList.add('active');
            displayCourseDetails(course);
        }
        
		const summary = course.getDisplaySummary();
        
		        courseItem.innerHTML = `
            <div class="course-id">${summary.id}</div>
            <div class="course-title">${summary.title}</div>
            <div class="course-semester">${summary.semester}</div>
            <div class="course-meta">
                <span class="course-level">Level ${summary.level}</span>
                ${summary.instructor ? `<span class="course-instructor">• ${summary.instructor}</span>` : ''}
            </div>
        `;
        courseItem.addEventListener('click', () => {
            document.querySelectorAll('.course-item').forEach(item => {
                item.classList.remove('active');
            });
            courseItem.classList.add('active');
            displayCourseDetails(course);
        });
        
        courseList.appendChild(courseItem);
    });
}

function populateDepartmentDropdown(courses) {
    const dropdown = document.getElementById('dropdown1');
    // Keep the "All" option and clear others
    dropdown.innerHTML = '<option value="All">All</option>';
    
    // Get unique departments
    //const departments = [...new Set(courses.map(course => course.department))].sort();
	const departments = Course.getDepartments(courses);
    
    departments.forEach(dept => {
        const option = document.createElement('option');
        option.value = dept;
        option.textContent = dept;
        dropdown.appendChild(option);
    });
}

function populateLevelDropdown(courses) {
    const dropdown = document.getElementById('dropdown2');
    dropdown.innerHTML = '<option value="All">All</option>';
    
    // Get unique levels and sort them numerically
    //const levels = [...new Set(courses.map(course => course.level))].sort((a, b) => a - b);
	const levels = Course.getLevels(courses);
    
    levels.forEach(level => {
        const option = document.createElement('option');
        option.value = level;
        option.textContent = `${level} Level`;
        dropdown.appendChild(option);
    });
}

function populateCreditsDropdown(courses) {
    const dropdown = document.getElementById('dropdown3');
    dropdown.innerHTML = '<option value="All">All</option>';
    
    // Get unique credit values and sort them
    //const credits = [...new Set(courses.map(course => course.credits))].sort((a, b) => a - b);
	const credits = Course.getCredits(courses);
    
    credits.forEach(credit => {
        const option = document.createElement('option');
        option.value = credit;
        option.textContent = `${credit} credit${credit !== 1 ? 's' : ''}`;
        dropdown.appendChild(option);
    });
}

function populateInstructorDropdown(courses) {
    const dropdown = document.getElementById('dropdown4'); // Note: fixed ID conflict
    dropdown.innerHTML = '<option value="All">All</option>';
    
    // Get unique instructors, filter out null/undefined, and sort
    //const instructors = [...new Set(courses.map(course => course.instructor))]
    //    .filter(instructor => instructor !== null && instructor !== undefined && instructor !== '')
    //    .sort();
	const instructors = Course.getInstructors(courses);
    
    instructors.forEach(instructor => {
        const option = document.createElement('option');
        option.value = instructor;
        option.textContent = instructor;
        dropdown.appendChild(option);
    });
}

function populateSortDropdown() {
    const dropdown = document.getElementById('dropdown5');
    dropdown.innerHTML = `
        <option value="none">None</option>
        <option value="id_asc">ID (A-Z)</option>
        <option value="id_desc">ID (Z-A)</option>
        <option value="title_asc">Title (A-Z)</option>
        <option value="title_desc">Title (Z-A)</option>
        <option value="semester_asc">Semester (Earliest first)</option>
        <option value="semester_desc">Semester (Latest first)</option>
    `;
}