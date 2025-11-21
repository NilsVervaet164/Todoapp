-- Create tables for the French Task Management App
-- Run this script in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create types table
CREATE TABLE IF NOT EXISTS types (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projets table
CREATE TABLE IF NOT EXISTS projets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    categorie VARCHAR(50) CHECK (categorie IN ('pro', 'perso')),
    couleur VARCHAR(7) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titre VARCHAR(255) NOT NULL,
    description TEXT,
    priorite FLOAT DEFAULT 50 CHECK (priorite >= 0 AND priorite <= 100),
    importance FLOAT DEFAULT 50 CHECK (importance >= 0 AND importance <= 100),
    taille INTEGER CHECK (taille IN (1, 2, 3, 5, 8, 13, 21, 34)),
    type_id UUID REFERENCES types(id) ON DELETE SET NULL,
    projet_id UUID REFERENCES projets(id) ON DELETE SET NULL,
    completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_types_updated_at BEFORE UPDATE ON types
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projets_updated_at BEFORE UPDATE ON projets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default task types
INSERT INTO types (nom) VALUES
    ('Tâche'),
    ('Bug'),
    ('Amélioration'),
    ('Idée')
ON CONFLICT DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tasks_type_id ON tasks(type_id);
CREATE INDEX IF NOT EXISTS idx_tasks_projet_id ON tasks(projet_id);
CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
CREATE INDEX IF NOT EXISTS idx_tasks_completed_at ON tasks(completed_at);

-- Enable Row Level Security (RLS)
ALTER TABLE types ENABLE ROW LEVEL SECURITY;
ALTER TABLE projets ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (modify based on your auth needs)
CREATE POLICY "Enable read access for all users" ON types FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON types FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON types FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON types FOR DELETE USING (true);

CREATE POLICY "Enable read access for all users" ON projets FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON projets FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON projets FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON projets FOR DELETE USING (true);

CREATE POLICY "Enable read access for all users" ON tasks FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON tasks FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update for all users" ON tasks FOR UPDATE USING (true);
CREATE POLICY "Enable delete for all users" ON tasks FOR DELETE USING (true);
