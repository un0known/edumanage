# Base image: Node 20 on a small Debian Linux
FROM node:20-slim

# Prisma needs OpenSSL inside the container
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# All following commands run inside /app in the container
WORKDIR /app

# Copy only package files first, so Docker can cache the npm install step
COPY package*.json ./
RUN npm install

# Copy the rest of the source code
COPY . .

# Generate the Prisma client and build the NestJS app into /dist
RUN npx prisma generate
RUN npm run build

# Document the port the app listens on (change if yours is different)
EXPOSE 3001

# Start the compiled app
CMD ["node", "dist/main.js"]