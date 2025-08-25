-- Drop existing tables if they exist
DROP TABLE IF EXISTS report_updates;
DROP TABLE IF EXISTS reports;
DROP TABLE IF EXISTS users;

-- Drop existing types
DROP TYPE IF EXISTS report_status;

-- Create enum for report status
CREATE TYPE report_status AS ENUM ('pending', 'process', 'resolved', 'rejected');

-- Create tables
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100),
    role VARCHAR(20) DEFAULT 'citizen', -- citizen or admin
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reports (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    description TEXT NOT NULL,
    location TEXT NOT NULL,
    image_url TEXT,
    status report_status DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE report_updates (
    id SERIAL PRIMARY KEY,
    report_id INTEGER REFERENCES reports(id),
    status report_status NOT NULL,
    notes TEXT,
    updated_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_reports_user_id ON reports(user_id);
CREATE INDEX idx_reports_status ON reports(status);
CREATE INDEX idx_report_updates_report_id ON report_updates(report_id);

-- Create function to update timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger
CREATE TRIGGER update_reports_updated_at
    BEFORE UPDATE ON reports
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default admin
INSERT INTO users (phone_number, name, role) 
VALUES ('admin', 'Admin Desa', 'admin');

-- Sample data
INSERT INTO users (phone_number, name, role)
VALUES 
    ('6285736907011', 'Warga Test 1', 'citizen'),
    ('6285736907022', 'Warga Test 2', 'citizen');

-- Sample reports
INSERT INTO reports (user_id, description, location, status)
VALUES 
    (2, 'Jalan berlubang di depan rumah warga', 'Jl. Kenanga RT 02/RW 03', 'pending'),
    (3, 'Lampu jalan mati', 'Jl. Melati RT 03/RW 02', 'process');

-- Sample updates
INSERT INTO report_updates (report_id, status, notes, updated_by)
VALUES 
    (2, 'process', 'Sedang dalam pemeriksaan tim teknis', 1);
