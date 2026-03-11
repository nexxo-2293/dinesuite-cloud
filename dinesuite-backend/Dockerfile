FROM node:20-alpine
WORKDIR /app

# Install dependencies first (better layer caching)
COPY package*.json ./
RUN npm install

# Copy application source code
COPY . .

# Pre-generate the Prisma client for production
ENV NODE_ENV=production
RUN npx prisma generate

# Expose backend port
EXPOSE 8000

# Run Prisma migrations then start the server.
# 'prisma migrate deploy' applies any pending migrations safely.
# It does NOT reset data — it is safe to run on every startup.
CMD ["sh", "-c", "npx prisma migrate deploy && node server.js"]
