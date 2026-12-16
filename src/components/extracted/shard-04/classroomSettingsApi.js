import { loadStripe } from '@stripe/stripe-js';
import { toast } from 'react-toastify';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;
const frontendBaselink = process.env.NEXT_PUBLIC_FRONTEND_URL;
const STRIPE_KEY = process.env.NEXT_PUBLIC_APP_STRIPE_KEY;

export async function fetchClassroomAuth(classCode) {
  try {
    const res = await request(`${baseUrl}/classroom/auth/${classCode}`, 'GET', null);
    return Boolean(res?.success && res.isTeacher);
  } catch (err) {
    console.log(err);
    return false;
  }
}

export async function fetchClassroomDetails(classCode) {
  const data = await request(
    `${baseUrl}/classroom/classroom-by-classcode/${classCode}`,
    'GET',
    null
  );
  if (data?.success) {
    return data.body;
  }
  console.log('Error when getting classroom info', data?.message);
  return null;
}

export async function requestTeacherInviteLink(classCode, email) {
  const data = await request(
    `${baseUrl}/classroom/getAccessToken?classCode=${classCode}&email=${email}`,
    'GET',
    null
  );
  if (data?.success) {
    return `${frontendBaselink}/groups/invites/${classCode}/${data.body}`;
  }
  return data?.message || 'Unable to generate invite link';
}

export async function deleteClassroomRequest(classCode, classroomId) {
  try {
    const data = await request(`${baseUrl}/classroom/remove`, 'POST', {
      classCode,
      classroomId,
    });
    if (data?.success) return true;
    toast.error(data?.message || 'Unable to delete classroom');
  } catch (err) {
    console.log(err);
  }
  return false;
}

export async function leaveClassroomRequest(classroomId) {
  try {
    const data = await request(`${baseUrl}/classroom/leave`, 'POST', {
      isTeacher: true,
      classroomId,
    });
    return Boolean(data?.success);
  } catch (err) {
    console.log(err);
    return false;
  }
}

export async function toggleBlacklistRequest(username, classroomId, isBlacklisted) {
  const action = isBlacklisted ? 'unBlackListStudent' : 'blackListStudent';
  try {
    const data = await request(`${baseUrl}/classroom/${action}`, 'POST', {
      username,
      classroomId,
    });
    if (data?.success) {
      toast.success(
        `The student has been ${isBlacklisted ? 'unblackListed' : 'blackListed'}`
      );
      return true;
    }
    console.log('Error has occurred when changing student status');
  } catch (err) {
    console.log(err);
  }
  return false;
}

export async function addSeatToClassRequest(pricingPlan, classroomId, seatsToAdd) {
  try {
    const data = await request(`${baseUrl}/classroom/add-seat`, 'POST', {
      pricingPlan,
      classroomId,
      seatsToAdd,
    });
    if (data?.success) {
      if (data.sessionId) {
        const stripe = await loadStripe(STRIPE_KEY);
        await stripe.redirectToCheckout({ sessionId: data.sessionId });
      }
    } else {
      console.log('Error when adding seat');
    }
  } catch (err) {
    console.log(err);
  }
}

export async function saveClassroomRequest(classCode, payload) {
  const data = await request(`${baseUrl}/classroom/save/${classCode}`, 'POST', payload);
  return Boolean(data?.success);
}
