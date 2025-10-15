-- Users table to store user information
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Meetings table with more detailed information
CREATE TABLE meetings (
  meeting_id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  host_id INTEGER REFERENCES users(id),
  is_private BOOLEAN DEFAULT true,
  max_participants INTEGER DEFAULT 100,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  scheduled_start TIMESTAMP WITH TIME ZONE,
  scheduled_end TIMESTAMP WITH TIME ZONE,
  meeting_status VARCHAR(20) DEFAULT 'scheduled' CHECK (meeting_status IN ('scheduled', 'active', 'completed', 'cancelled'))
);

-- Meeting participants with role-based access
CREATE TABLE meeting_participants (
  id SERIAL PRIMARY KEY,
  meeting_id VARCHAR(255) REFERENCES meetings(meeting_id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(20) DEFAULT 'participant' CHECK (role IN ('host', 'co-host', 'participant')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (meeting_id, user_id)
);

-- Meeting settings for customization
CREATE TABLE meeting_settings (
  meeting_id VARCHAR(255) PRIMARY KEY REFERENCES meetings(meeting_id) ON DELETE CASCADE,
  allow_chat BOOLEAN DEFAULT true,
  allow_screen_share BOOLEAN DEFAULT true,
  mute_on_entry BOOLEAN DEFAULT true,
  waiting_room_enabled BOOLEAN DEFAULT true,
  recording_enabled BOOLEAN DEFAULT false,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Meeting chat messages
CREATE TABLE chat_messages (
  id SERIAL PRIMARY KEY,
  meeting_id VARCHAR(255) REFERENCES meetings(meeting_id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  message TEXT NOT NULL,
  is_private BOOLEAN DEFAULT false,
  recipient_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_meetings_host_id ON meetings(host_id);
CREATE INDEX idx_meeting_participants_meeting_id ON meeting_participants(meeting_id);
CREATE INDEX idx_meeting_participants_user_id ON meeting_participants(user_id);
CREATE INDEX idx_chat_messages_meeting_id ON chat_messages(meeting_id);

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at columns
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_meeting_settings_updated_at
    BEFORE UPDATE ON meeting_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();