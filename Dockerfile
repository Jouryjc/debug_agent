FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

# Install dependencies
# Using legacy-peer-deps to avoid conflicts with langchain versions if any
RUN npm install --legacy-peer-deps

COPY . .

# Build TypeScript code
RUN npx tsc

# Expose any necessary ports (though this is a CLI tool)
# EXPOSE 3000

# Entry point
CMD ["node", "dist/index.js", "diagnose"]
