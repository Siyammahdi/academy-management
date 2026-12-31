import { redirect } from 'next/navigation'

export default function StudentClassroomRedirectPage() {
  redirect('/dashboard/courses')
}
