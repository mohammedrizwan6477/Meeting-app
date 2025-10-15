export default async function handler(req, res) {
  const { meetingId } = req.query;
  const userId = req.headers.authorization?.split(' ')[1]; // Extract user ID from token

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Replace with your database or backend logic
  // Example: Check if userId is in the meeting's participant list
  const isParticipant = await checkUserInMeeting(userId, meetingId);

  if (isParticipant) {
    return res.status(200).json({ success: true });
  } else {
    return res.status(403).json({ error: 'Not a participant' });
  }
}

// Mock function (replace with actual database query)
async function checkUserInMeeting(userId, meetingId) {
  // Example: Check a database or external service
  // For demo, assume userId '1' is in meeting '123'
  return userId === '1' && meetingId === '123';
}