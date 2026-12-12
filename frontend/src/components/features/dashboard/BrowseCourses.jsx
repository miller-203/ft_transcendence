
import { useState } from 'react'
import { courses } from './data/studentData'

function CourseFilters({ onFilterChange, onReset }) {
  return (
    <div className="course-filters">
      <div className="filter-field">
        <label htmlFor="category">Category</label>
        <select
          id="category"
          onChange={(event) =>
            onFilterChange('category', event.target.value)
          }
        >
          <option value="All categories">All categories</option>
          <option value="Programming">Programming</option>
          <option value="Languages">Languages</option>
          <option value="Science">Science</option>
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="teacher">Teacher</label>
        <select
          id="teacher"
          onChange={(event) =>
            onFilterChange('teacher', event.target.value)
          }
        >
          <option value="Any teacher">Any teacher</option>
          <option value="Dr. Amal Idrissi">Dr. Amal Idrissi</option>
          <option value="Marc Lefevre">Marc Lefevre</option>
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="sort">Sort by</label>
        <select
          id="sort"
          onChange={(event) =>
            onFilterChange('sort', event.target.value)
          }
        >
          <option value="Newest first">Newest first</option>
          <option value="Title A to Z">Title A to Z</option>
          <option value="Teacher">Teacher</option>
        </select>
      </div>

      <button type="button" className="reset-button" onClick={onReset}>
        Reset filters
      </button>
    </div>
  )
}

function CourseCard({ course }) {
  return (
    <article className="course-card">
      <div
        className="course-cover"
        style={{ backgroundColor: course.tint }}
      >
        <span>{course.category}</span>
      </div>

      <div className="course-info">
        <h3>{course.title}</h3>
        <p>{course.blurb}</p>

        <div className="course-meta">
          <span>
            {course.teacher} · {course.lessons} lessons
          </span>

          <span style={{ color: course.statusColor }}>
            {course.status}
          </span>
        </div>
      </div>
    </article>
  )
}

function Pagination() {
  const [currentPage, setCurrentPage] = useState(1)

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() => setCurrentPage(currentPage - 1)}
      >
        Prev
      </button>

      {[1, 2, 3].map((page) => (
        <button
          type="button"
          key={page}
          className={currentPage === page ? 'current-page' : ''}
          aria-current={currentPage === page ? 'page' : undefined}
          onClick={() => setCurrentPage(page)}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage === 3}
        onClick={() => setCurrentPage(currentPage + 1)}
      >
        Next
      </button>
    </nav>
  )
}

function BrowseCourses() {
  const [filters, setFilters] = useState({
    category: 'All categories',
    teacher: 'Any teacher',
    sort: 'Newest first',
  })

  function handleFilterChange(name, value) {
    setFilters((previousFilters) => ({
      ...previousFilters,
      [name]: value,
    }))
  }

  function resetFilters() {
    setFilters({
      category: 'All categories',
      teacher: 'Any teacher',
      sort: 'Newest first',
    })
  }

  let filteredCourses = courses.filter((course) => {
    const matchesCategory =
      filters.category === 'All categories' ||
      course.category === filters.category

    const matchesTeacher =
      filters.teacher === 'Any teacher' ||
      course.teacher === filters.teacher

    return matchesCategory && matchesTeacher
  })

  if (filters.sort === 'Title A to Z') {
    filteredCourses = [...filteredCourses].sort((a, b) =>
      a.title.localeCompare(b.title)
    )
  }

  if (filters.sort === 'Teacher') {
    filteredCourses = [...filteredCourses].sort((a, b) =>
      a.teacher.localeCompare(b.teacher)
    )
  }

  return (
    <section className="browse-section">
      <h2>Browse courses</h2>

      <CourseFilters
        onFilterChange={handleFilterChange}
        onReset={resetFilters}
      />

      <div className="course-grid">
        {filteredCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>

      <Pagination />
    </section>
  )
}

export default BrowseCourses
