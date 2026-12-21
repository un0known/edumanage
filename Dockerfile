# Base image: Node 20 on a small Debian Linux
FROM node:20-slim

WORKDIR /app

# Copy package files first so the npm install step is cached
COPY package*.json ./
RUN npm install

# Copy the rest of the source code
COPY . .

# NEXT_PUBLIC_ variables are baked into the JS at BUILD time,
# so we pass the API URL in as a build argument
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Build the Next.js app
RUN npm run build

# Next.js listens on 3000 by default
EXPOSE 3000

# Start the production server
CMD ["npm", "run", "start"]