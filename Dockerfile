FROM node:22-slim

WORKDIR /app

# Install dependencies first for better caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the application
COPY . .

# Build the frontend and backend
RUN npm run build

# Expose the port Railway will use
EXPOSE 3000
ENV NODE_ENV=production

# Start the application
CMD ["npm", "run", "start"]
