import { sql } from '@vercel/postgres';

export default async function initDb() {
  try {
    // Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        name VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create meetings table
    await sql`
      CREATE TABLE IF NOT EXISTS meetings (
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
    `;

    // Create meeting participants table
    await sql`
      CREATE TABLE IF NOT EXISTS meeting_participants (
        id SERIAL PRIMARY KEY,
        meeting_id VARCHAR(255) REFERENCES meetings(meeting_id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        role VARCHAR(20) DEFAULT 'participant' CHECK (role IN ('host', 'co-host', 'participant')),
        joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (meeting_id, user_id)
      );
    `;

    // Create meeting settings table
    await sql`
      CREATE TABLE IF NOT EXISTS meeting_settings (
        meeting_id VARCHAR(255) PRIMARY KEY REFERENCES meetings(meeting_id) ON DELETE CASCADE,
        allow_chat BOOLEAN DEFAULT true,
        allow_screen_share BOOLEAN DEFAULT true,
        mute_on_entry BOOLEAN DEFAULT true,
        waiting_room_enabled BOOLEAN DEFAULT true,
        recording_enabled BOOLEAN DEFAULT false,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create chat messages table
    await sql`
      CREATE TABLE IF NOT EXISTS chat_messages (
        id SERIAL PRIMARY KEY,
        meeting_id VARCHAR(255) REFERENCES meetings(meeting_id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        message TEXT NOT NULL,
        is_private BOOLEAN DEFAULT false,
        recipient_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create indexes
    await sql`CREATE INDEX IF NOT EXISTS idx_meetings_host_id ON meetings(host_id);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_meeting_participants_meeting_id ON meeting_participants(meeting_id);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_meeting_participants_user_id ON meeting_participants(user_id);`;
    await sql`CREATE INDEX IF NOT EXISTS idx_chat_messages_meeting_id ON chat_messages(meeting_id);`;

    // Create updated_at trigger function
    await sql`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `;

    // Add triggers for updated_at columns
    await sql`
      DROP TRIGGER IF EXISTS update_users_updated_at ON users;
      CREATE TRIGGER update_users_updated_at
          BEFORE UPDATE ON users
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
    `;

    await sql`
      DROP TRIGGER IF EXISTS update_meeting_settings_updated_at ON meeting_settings;
      CREATE TRIGGER update_meeting_settings_updated_at
          BEFORE UPDATE ON meeting_settings
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
    `;

    console.log('Database initialized successfully!');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}