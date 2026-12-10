import { ChevronDown } from 'lucide-react'
import { cukAcademics, departmentsForSchool, programmeLevels } from '../config/cukAcademics'

interface Props {
  school: string
  department: string
  programmeLevel: string
  onSchoolChange: (school: string, department: string) => void
  onDepartmentChange: (department: string) => void
  onProgrammeLevelChange: (level: string) => void
  required?: boolean
  includeLevel?: boolean
  className?: string
}

export function SchoolDepartmentFields({ school, department, programmeLevel, onSchoolChange, onDepartmentChange, onProgrammeLevelChange, required = true, includeLevel = true, className }: Props) {
  const departments = departmentsForSchool(school)
  return <div className={className}>
    <div className="form-row academic-select-row">
      <label>School / Institute {required && '*' }<span className="select-wrap">
        <select required={required} value={school} onChange={(e) => {
          const nextSchool = e.target.value
          const nextDepartments = departmentsForSchool(nextSchool)
          onSchoolChange(nextSchool, nextDepartments.length === 1 ? nextDepartments[0] : '')
        }}>
          <option value="">Select School / Institute</option>
          {cukAcademics.map((unit) => <option key={unit.name} value={unit.name}>{unit.name}</option>)}
        </select><ChevronDown size={16} />
      </span></label>
      <label>Department {required && '*' }<span className="select-wrap">
        <select required={required} disabled={!school} value={department} onChange={(e) => onDepartmentChange(e.target.value)}>
          <option value="">{school ? 'Select Department' : 'Choose a School / Institute first'}</option>
          {departments.map((item) => <option key={item} value={item}>{item}</option>)}
        </select><ChevronDown size={16} />
      </span></label>
    </div>
    {includeLevel && <label>Programme Level {required && '*' }<span className="select-wrap">
      <select required={required} value={programmeLevel} onChange={(e) => onProgrammeLevelChange(e.target.value)}>
        <option value="">Select Programme Level</option>
        {programmeLevels.map((item) => <option key={item}>{item}</option>)}
      </select><ChevronDown size={16} />
    </span></label>}
  </div>
}
