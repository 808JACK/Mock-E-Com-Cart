# Starting MongoDB for Development

## Option 1: Local MongoDB Installation

### Windows
```bash
# Start MongoDB service
net start MongoDB

# Or if installed manually
mongod --dbpath "C:\data\db"
```

### macOS (with Homebrew)
```bash
# Start MongoDB service
brew services start mongodb-community

# Or run directly
mongod --config /usr/local/etc/mongod.conf
```

### Linux (Ubuntu/Debian)
```bash
# Start MongoDB service
sudo systemctl start mongod

# Enable auto-start on boot
sudo systemctl enable mongod
```

## Option 2: MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account and cluster
3. Get your connection string
4. Update `.env` file:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/vibe-commerce
   ```

## Option 3: Docker

```bash
# Run MongoDB in Docker container
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Stop container
docker stop mongodb

# Start existing container
docker start mongodb
```

## Verify Connection

After starting MongoDB, you can verify the connection:

```bash
# Test connection with MongoDB shell
mongosh

# Or test with the API
node test-api.js
```

## Default Connection

The backend is configured to connect to:
- **Host**: localhost
- **Port**: 27017
- **Database**: vibe-commerce

No authentication is required for local development.