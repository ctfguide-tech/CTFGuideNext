import { toast } from 'react-toastify';

export function parseAssignmentDate(dueDate, time) {
  try {
    const dateParts = dueDate.split('-');
    const inputDate = new Date(dateParts[0], dateParts[1] - 1, dateParts[2]);
    const currentDate = new Date();

    if (
      inputDate.getFullYear() === currentDate.getFullYear() &&
      inputDate.getMonth() === currentDate.getMonth() &&
      inputDate.getDate() === currentDate.getDate()
    ) {
      const givenDateTime = new Date(
        `${new Date().toISOString().split('T')[0]}T${time}:00`
      );
      const time1 = currentDate.toString().split(' ')[4];
      const time2 = givenDateTime.toString().split(' ')[4];
      const [hours1, minutes1, seconds1] = time1.split(':').map(Number);
      const [hours2, minutes2, seconds2] = time2.split(':').map(Number);

      const date1 = new Date(2024, 0, 1, hours1, minutes1, seconds1);
      const date2 = new Date(2024, 0, 1, hours2, minutes2, seconds2);

      if (date1.getTime() < date2.getTime()) return 1;
      if (date1.getTime() > date2.getTime()) return -1;
      return 0;
    }

    if (inputDate.getTime() < currentDate.getTime()) {
      return -1;
    }
    return 1;
  } catch (err) {
    console.log(err);
    return -1;
  }
}

export function validateAssignmentForm({
  dueDate,
  time,
  selectedOption,
  selectedCategory,
  assignmentPoints,
  title,
  latePenalty,
}) {
  const errorList = [];

  if (!dueDate) {
    errorList.push('Invalid due date');
    toast.error('Invalid due date');
  }
  if (!time) {
    errorList.push('Invalid Time');
    toast.error('Invalid Time');
  }
  if (!selectedOption) {
    errorList.push('Please select a challenge option');
    toast.error('Please select a challenge option');
  }
  if (!selectedCategory) {
    errorList.push('Please select a category');
    toast.error('Please select a category');
  }
  if (assignmentPoints === '' || Number(assignmentPoints) < 0) {
    errorList.push('Points value cant be less than 0');
    toast.error('The assignment points value must be greater than or equal to 0.');
  }
  if (!title) {
    errorList.push('Invalid title');
    toast.error('Challenge title is invalid.');
  }
  if (parseAssignmentDate(dueDate, time) === -1) {
    errorList.push('Duedate isin the past');
    toast.error('Please choose a due date in the future.');
  }
  if (latePenalty === '') {
    errorList.push('Enter late penalty');
    toast.error(
      "You haven't entered a late penalty. If you don't want to penalize late submissions, enter 0."
    );
  }

  return errorList;
}
