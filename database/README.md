# DevFlow Database

## Database Information

- **Database:** MySQL
- **Database Name:** `devflow_db`
- **Version:** MySQL 8.0

## Files

- `schema.sql` – Contains the database structure, including table definitions and relationships.

## Setup Instructions

### 1. Create the database

```sql
CREATE DATABASE devflow_db;
```

### 2. Import the schema

Run this command from the database folder:

```bash
mysql -u root -p devflow_db < schema.sql
```

### 3. Configure Backend

Configure the following environment variables:

- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`

The Spring Boot application uses these values to connect securely to the database.

## Note

The schema file contains database structure only. Existing application records are not included.