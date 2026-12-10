export const cukAcademics = [
  {
    name: 'School of Business and Economics (SBE)',
    departments: [
      'Department of Accounting and Finance (DAF)',
      'Department of Entrepreneurship and Economics (DEE)',
    ],
  },
  {
    name: 'School of Computing and Mathematics (SCM)',
    departments: [
      'Department of Computer Science and Information Technology (DCSIT)',
      'Department of Mathematical Sciences (DMS)',
    ],
  },
  {
    name: 'School of Co-operatives and Community Development (SCCD)',
    departments: [
      'Department of Co-operatives and Agribusiness Management (DCAM)',
      'Department of Community Development and Environmental Management (DCEM)',
    ],
  },
  {
    name: 'Institute of Technical and Vocational Education and Training (ITVET)',
    departments: ['Diploma & Certificate Programmes (TVET)'],
  },
] as const

export const programmeLevels = ['Undergraduate', 'Diploma', 'Certificate', 'Postgraduate'] as const
export type ProgrammeLevel = (typeof programmeLevels)[number]
export type CukSchool = (typeof cukAcademics)[number]['name']
export type CukDepartment = (typeof cukAcademics)[number]['departments'][number]
export const cukSchools = cukAcademics.map((unit) => unit.name)
export function departmentsForSchool(school: string): readonly string[] {
  return cukAcademics.find((unit) => unit.name === school)?.departments ?? []
}
