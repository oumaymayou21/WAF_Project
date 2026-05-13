import sqlite3
import os

DB_PATH = 'protection_web.db'

def init_db():
    print(f"Initializing database at {os.path.abspath(DB_PATH)}")
    
    # Read schema
    with open('schema.sql', 'r') as f:
        schema = f.read()
        
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create tables
    cursor.executescript(schema)
    
    # Insert some default rules
    rules = [
        ('ip', '192.168.1.100', 'block', 'Block specific suspicious IP'),
        ('path', '/admin', 'block', 'Block access to admin endpoint'),
        ('path', '/api/sensitive', 'block', 'Block access to sensitive API'),
        ('user_agent', 'curl', 'block', 'Block curl requests')
    ]
    
    # Check if we already have rules
    cursor.execute("SELECT COUNT(*) FROM rules")
    count = cursor.fetchone()[0]
    
    if count == 0:
        cursor.executemany(
            "INSERT INTO rules (type, value, action, description) VALUES (?, ?, ?, ?)", 
            rules
        )
        print("Inserted default rules.")
    else:
        print(f"Database contains {count} rules. Skipping default insertion.")
        
    conn.commit()
    conn.close()
    print("Database initialization complete.")

if __name__ == '__main__':
    init_db()
