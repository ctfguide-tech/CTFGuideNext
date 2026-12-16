import s from './Classroom.module.css';

export function readClassroom(form) {
  const values = new FormData(form);
  return {
    name: values.get('name').trim(),
    description: values.get('description').trim(),
    org: values.get('org').trim().toLowerCase().replace(/^@/, ''),
    numberOfSeats: Number(values.get('seats')),
    open: values.has('open'),
  };
}

export default function ClassroomFields({ classroom }) {
  return (
    <>
      <label htmlFor="course_name">
        Course name
        <input
          id="course_name"
          name="name"
          type="text"
          required
          pattern=".*\S.*"
          defaultValue={classroom?.name || ''}
          placeholder="Introduction to cybersecurity"
        />
      </label>
      <label htmlFor="course_description">
        Description (optional)
        <textarea
          id="course_description"
          name="description"
          rows={4}
          defaultValue={classroom?.description || ''}
          placeholder="What will students work on?"
        />
      </label>
      <div className={s.pair}>
        <label htmlFor="course_seats">
          Student seats
          <input
            id="course_seats"
            type="number"
            min={classroom?.numberOfSeats || 1}
            step={1}
            name="seats"
            required
            inputMode="numeric"
            defaultValue={classroom?.numberOfSeats || ''}
            placeholder="30"
          />
          <small>
            {classroom
              ? classroom.pricingPlan === 'institution'
                ? 'Additional seats require checkout.'
                : 'You can add seats as your class grows.'
              : 'Set the maximum number of students.'}
          </small>
        </label>
        <label htmlFor="email_domain">
          Email domain (optional)
          <input
            id="email_domain"
            type="text"
            name="org"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck="false"
            defaultValue={classroom?.org || ''}
            placeholder="school.edu"
          />
          <small>Restrict enrollment to this email domain.</small>
        </label>
      </div>
      <label className={s.check}>
        <input
          type="checkbox"
          name="open"
          defaultChecked={classroom?.open ?? true}
        />{' '}
        Allow students to join by class code
      </label>
    </>
  );
}
