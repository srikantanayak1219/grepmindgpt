FROM node:20-slim
WORKDIR /app
COPY package.json package-lock.json* ./
RUN apt-get update && apt-get install -y python3 ffmpeg build-essential && rm -rf /var/lib/apt/lists/*
RUN npm install --production
COPY . .
EXPOSE 4000
CMD ["node","server.js"]
