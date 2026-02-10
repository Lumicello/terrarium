FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

# Create state directory
RUN mkdir -p /app/state

EXPOSE 3001

CMD ["node", "server.js"]
